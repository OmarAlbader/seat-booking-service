import { setTimeout as sleep } from 'node:timers/promises';
import { expect, test } from 'vitest';
import { ExpiryWorker } from '../src/holds/expiry.worker.js';
import { HoldsService } from '../src/holds/holds.service.js';
import { newEvent, uniqueUser } from './helpers.js';
import { useIsolatedDb } from './isolated-db.js';

const { db } = useIsolatedDb();
const holds = new HoldsService();
const workers = [new ExpiryWorker(db), new ExpiryWorker(db)];

const createHold = (eventId: string, user: string, seatIds: string[]) =>
  db.transaction((tx) => holds.create(tx, eventId, user, seatIds));
const confirm = (holdId: string, user: string) => db.transaction((tx) => holds.confirm(tx, holdId, user));
const cancel = (holdId: string, user: string) => db.transaction((tx) => holds.cancel(tx, holdId, user));
const setExpiry = (holdId: string, ms: number) =>
  db.pool.query(`UPDATE holds SET expires_at = clock_timestamp() + $2 * interval '1 ms' WHERE id = $1`, [holdId, ms]);

async function stateOf(holdId: string, eventId: string, seatIds: string[]) {
  const { rows } = await db.pool.query(
    `SELECT (SELECT status FROM holds WHERE id = $1) AS hold,
            (SELECT count(*)::int FROM bookings WHERE hold_id = $1) AS bookings,
            (SELECT array_agg(DISTINCT status) FROM seats WHERE event_id = $2 AND seat_id = ANY($3)) AS seats`,
    [holdId, eventId, seatIds],
  );
  return rows[0];
}

test('T2: a confirm and an expiry at the same moment, 50 times: exactly one wins', async () => {
  const eventId = await newEvent(db.pool);
  const wins = { confirm: 0, expiry: 0 };

  for (let run = 0; run < 50; run++) {
    const user = uniqueUser();
    const seatIds = [`A-${1 + (run % 10)}-1`, `A-${1 + (run % 10)}-2`].map((id) => id.replace('A', 'ABCDE'[Math.floor(run / 10)]!));
    const { holdId } = await createHold(eventId, user, seatIds);
    // The hold expires while the confirm is running. The random part is set in
    // the database, because JavaScript timers are too coarse for a 1 ms window.
    await setExpiry(holdId, Math.random() * 8);

    const stop = Date.now() + 40;
    const expireRepeatedly = async (worker: ExpiryWorker) => {
      let expired = 0;
      while (Date.now() < stop) if (await worker.runOnce()) expired++;
      return expired;
    };
    const [confirmed, ...expiries] = await Promise.all([
      confirm(holdId, user).then(
        () => true,
        (error) => {
          expect(error.code).toBe('HOLD_EXPIRED');
          return false;
        },
      ),
      ...workers.map(expireRepeatedly),
    ]);

    const expired = expiries.reduce((a, b) => a + b, 0);
    expect(expired).toBe(confirmed ? 0 : 1);
    expect(await stateOf(holdId, eventId, seatIds)).toEqual(
      confirmed
        ? { hold: 'confirmed', bookings: 1, seats: ['booked'] }
        : { hold: 'expired', bookings: 0, seats: ['free'] },
    );
    wins[confirmed ? 'confirm' : 'expiry']++;
  }

  console.log('T2 winners:', wins);
  // If one side always won, the race was not really tested.
  expect(wins.confirm).toBeGreaterThan(0);
  expect(wins.expiry).toBeGreaterThan(0);
});

test('a confirm that waited for a lock until after the expiry time fails', async () => {
  const eventId = await newEvent(db.pool);
  const user = uniqueUser();
  const { holdId } = await createHold(eventId, user, ['A-1-1']);
  await setExpiry(holdId, 200);

  const blocker = await db.pool.connect();
  await blocker.query('BEGIN');
  await blocker.query('SELECT 1 FROM holds WHERE id = $1 FOR UPDATE', [holdId]);
  const attempt = confirm(holdId, user).catch((error) => error); // starts before the expiry
  await sleep(300);
  await blocker.query('COMMIT');
  blocker.release();

  expect((await attempt).code).toBe('HOLD_EXPIRED');
});

test('an overdue hold cannot be confirmed or cancelled, even when no worker is running', async () => {
  const eventId = await newEvent(db.pool);
  const user = uniqueUser();
  const { holdId } = await createHold(eventId, user, ['A-1-1']);
  await setExpiry(holdId, 0);
  await expect(confirm(holdId, user)).rejects.toMatchObject({ code: 'HOLD_EXPIRED' });
  await expect(cancel(holdId, user)).rejects.toMatchObject({ code: 'HOLD_NOT_ACTIVE' });
});

test('cancel releases the seats at once, and only the owner can do it', async () => {
  const eventId = await newEvent(db.pool);
  const [ali, sara] = [uniqueUser('ali'), uniqueUser('sara')];
  const { holdId } = await createHold(eventId, ali, ['A-1-1']);
  await expect(cancel(holdId, sara)).rejects.toMatchObject({ code: 'HOLD_NOT_FOUND' });
  await expect(confirm(holdId, sara)).rejects.toMatchObject({ code: 'HOLD_NOT_FOUND' });
  await expect(confirm('not-a-uuid', ali)).rejects.toMatchObject({ code: 'HOLD_NOT_FOUND' });

  await cancel(holdId, ali);
  expect(await stateOf(holdId, eventId, ['A-1-1'])).toEqual({ hold: 'cancelled', bookings: 0, seats: ['free'] });
  await expect(cancel(holdId, ali)).rejects.toMatchObject({ code: 'HOLD_NOT_ACTIVE' });
  await expect(confirm(holdId, ali)).rejects.toMatchObject({ code: 'HOLD_NOT_ACTIVE' });

  const next = await createHold(eventId, sara, ['A-1-1']);
  expect((await confirm(next.holdId, sara)).seatIds).toEqual(['A-1-1']);
  await expect(confirm(next.holdId, sara)).rejects.toMatchObject({ code: 'HOLD_NOT_ACTIVE' });
});

// T2 depends on timing and can miss a bug that needs an exact order of steps.
// This test forces that order: the confirm has passed its checks but is not
// finished when the hold passes its expiry time and a worker looks for work.
test('an expiry cannot interrupt a confirm that is already in progress', async () => {
  while (await workers[0]!.runOnce()); // clear overdue holds left by other tests
  const eventId = await newEvent(db.pool);
  const user = uniqueUser();
  const { holdId } = await createHold(eventId, user, ['A-1-1']);
  await setExpiry(holdId, 200);

  const blocker = await db.pool.connect();
  await blocker.query('BEGIN');
  await blocker.query(`SELECT 1 FROM seats WHERE event_id = $1 AND seat_id = 'A-1-1' FOR UPDATE`, [eventId]);
  const confirming = confirm(holdId, user).catch((error) => error); // stops at the locked seat
  await sleep(300); // now past the expiry time
  const expiring = workers[0]!.runOnce().catch((error) => error);
  await sleep(50);
  await blocker.query('COMMIT');
  blocker.release();

  expect(await confirming).toMatchObject({ seatIds: ['A-1-1'] });
  expect(await expiring).toBe(false);
  expect(await stateOf(holdId, eventId, ['A-1-1'])).toEqual({ hold: 'confirmed', bookings: 1, seats: ['booked'] });
});
