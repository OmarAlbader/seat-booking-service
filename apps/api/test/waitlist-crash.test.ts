import { type ChildProcess, spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { newEvent } from './helpers.js';
import { useIsolatedDb } from './isolated-db.js';

const { db, url } = useIsolatedDb();

function startWorker(crashAfterWrite = 0): ChildProcess {
  return spawn(
    process.execPath,
    ['--import', 'tsx', fileURLToPath(new URL('./worker-process.ts', import.meta.url))],
    {
      env: { ...process.env, DATABASE_URL: url, CRASH_AFTER_WRITE: String(crashAfterWrite) },
      stdio: ['ignore', 'pipe', 'inherit'],
    },
  );
}

async function countOf(sql: string, eventId: string): Promise<number> {
  return (await db.pool.query<{ n: number }>(sql, [eventId])).rows[0]!.n;
}
const releasing = (eventId: string) =>
  countOf(`SELECT count(*)::int AS n FROM seats WHERE event_id = $1 AND status = 'releasing'`, eventId);
const offers = (eventId: string) =>
  countOf(`SELECT count(*)::int AS n FROM holds WHERE event_id = $1 AND from_waitlist`, eventId);

// One offer makes 4 writes: the hold, its seat list, the seats, the entry.
test.each([1, 2, 3, 4])('T3: a worker is killed after write %i of an offer, then workers restart', async (write) => {
  const eventId = await newEvent(db.pool);
  // 8 released seats in section B, and 5 people waiting for 2 seats each. The rest is booked.
  await db.pool.query(
    `WITH owner AS (
       INSERT INTO holds (event_id, user_id, status, created_at, expires_at)
       VALUES ($1, 'owner', 'confirmed', now(), now()) RETURNING id)
     UPDATE seats SET status = CASE WHEN row = 1 AND number <= 8 THEN 'releasing' ELSE 'booked' END,
                      hold_id = CASE WHEN row = 1 AND number <= 8 THEN NULL ELSE (SELECT id FROM owner) END
     WHERE event_id = $1 AND section = 'B'`,
    [eventId],
  );
  for (let i = 1; i <= 5; i++) {
    await db.pool.query(
      `INSERT INTO waitlist_entries (event_id, section, user_id, count) VALUES ($1, 'B', $2, 2)`,
      [eventId, `waiting-${i}`],
    );
  }

  const crashing = startWorker(write);
  let output = '';
  crashing.stdout!.on('data', (data) => (output += data));
  await once(crashing, 'exit');
  expect(output).toContain('crashing after');

  // Nothing of the unfinished offer was saved.
  expect(await offers(eventId)).toBe(0);
  expect(await releasing(eventId)).toBe(8);

  const workers = [startWorker(), startWorker()];
  try {
    for (let i = 0; i < 200 && (await releasing(eventId)) > 0; i++) await sleep(50);
    await sleep(600); // one more polling round, to catch a second offer
  } finally {
    await Promise.all(workers.map((worker) => (worker.kill('SIGKILL'), once(worker, 'exit'))));
  }

  const { rows: entries } = await db.pool.query(
    `SELECT w.user_id AS "user", w.status, w.hold_id AS "holdId",
            (SELECT count(*)::int FROM holds h WHERE h.event_id = w.event_id AND h.user_id = w.user_id) AS holds,
            ARRAY(SELECT seat_id FROM seats s WHERE s.hold_id = w.hold_id ORDER BY seat_id) AS seats
     FROM waitlist_entries w WHERE event_id = $1 ORDER BY seq`,
    [eventId],
  );
  // The first four in the queue got one offer each. The fifth is still waiting.
  expect(entries.map((e) => [e.status, e.holds, e.seats.length])).toEqual([
    ['offered', 1, 2],
    ['offered', 1, 2],
    ['offered', 1, 2],
    ['offered', 1, 2],
    ['waiting', 0, 0],
  ]);
  const offeredSeats = entries.flatMap((e) => e.seats);
  expect(new Set(offeredSeats).size).toBe(8);
  // The history also shows no seat that was ever offered twice.
  const history = `SELECT count(*)::int AS n FROM hold_seats JOIN holds ON holds.id = hold_id WHERE event_id = $1`;
  expect(await countOf(history, eventId)).toBe(8);
});
