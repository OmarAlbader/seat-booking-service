/**
 * Simulates a sale: each user loads the seat map, tries once to hold 1 to 4
 * random free seats, and confirms if that worked.
 *
 *   npm run load                       1,000 users, starting within 60 seconds
 *   npm run load -- --window 1         the same users, starting within 1 second
 *   npm run load -- --users 200        fewer users
 */
import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import pg from 'pg';

const API_URL = process.env.API_URL ?? 'http://localhost:8080';
const DATABASE_URL = process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5433/seats';

const { values: options } = parseArgs({
  options: { users: { type: 'string', default: '1000' }, window: { type: 'string', default: '60' } },
});
const userCount = Number(options.users);
const windowSeconds = Number(options.window);

const durations: number[] = [];
const failures = new Map<string, number>();
let foundNoFreeSeats = 0;

async function request(user: string, method: string, path: string, body?: unknown): Promise<any> {
  const start = performance.now();
  let code: string | undefined;
  let result: any;
  try {
    const response = await fetch(API_URL + path, {
      method,
      headers: { 'X-User-Id': user, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
    result = await response.json();
    if (!response.ok) code = `${response.status} ${result.error?.code}`;
  } catch (error) {
    code = `NO RESPONSE (${(error as Error).name})`;
  }
  durations.push(performance.now() - start);
  if (!code) return result;
  failures.set(code, (failures.get(code) ?? 0) + 1);
  return undefined;
}

async function simulateUser(eventId: string, user: string): Promise<void> {
  await sleep(Math.random() * windowSeconds * 1000);
  const seats: { seatId: string; status: string }[] | undefined = await request(user, 'GET', `/events/${eventId}/seats`);
  if (!seats) return;

  const free = seats.filter((seat) => seat.status === 'free').map((seat) => seat.seatId);
  if (free.length === 0) {
    foundNoFreeSeats++;
    return;
  }
  const wanted = Math.min(free.length, 1 + Math.floor(Math.random() * 4));
  const seatIds = Array.from({ length: wanted }, () => free.splice(Math.floor(Math.random() * free.length), 1)[0]);

  const hold = await request(user, 'POST', `/events/${eventId}/holds`, { seatIds });
  if (hold) await request(user, 'POST', `/holds/${hold.holdId}/confirm`);
}

const db = new pg.Client({ connectionString: DATABASE_URL });
await db.connect();
// A new event for every run, so runs can be repeated and Summer Concert stays untouched.
const eventId = `load-${randomUUID()}`;
await db.query(`SELECT create_event($1, 'Load test', now() + interval '30 days', 'Asia/Amman')`, [eventId]);

console.log(`${userCount} users, starting within ${windowSeconds} s...`);
const start = performance.now();
await Promise.all(Array.from({ length: userCount }, (_, i) => simulateUser(eventId, `load-${i}-${eventId.slice(5, 13)}`)));
const totalSeconds = (performance.now() - start) / 1000;

// Counted from the bookings and the seats each one was given, not from seats.status:
// a seat row can show only one owner, so it could hide a double booking.
const { rows: [result] } = await db.query(
  `WITH booked AS (
     SELECT hs.seat_id, count(*) AS times
     FROM bookings b JOIN hold_seats hs ON hs.hold_id = b.hold_id
     WHERE b.event_id = $1 GROUP BY hs.seat_id)
   SELECT (SELECT count(*)::int FROM booked) AS "seatsBooked",
          (SELECT count(*)::int FROM booked WHERE times > 1) AS "doubleBookings",
          (SELECT count(*)::int FROM bookings WHERE event_id = $1) AS bookings,
          (SELECT count(*)::int FROM seats WHERE event_id = $1 AND status = 'booked') AS "seatsMarkedBooked"`,
  [eventId],
);
await db.end();

durations.sort((a, b) => a - b);
const p95 = durations[Math.ceil(durations.length * 0.95) - 1] ?? 0;
const failureLines = [...failures].sort((a, b) => b[1] - a[1]).map(([code, n]) => `  ${code}: ${n}`);

console.log(`
Seats booked:           ${result.seatsBooked} of 500 (in ${result.bookings} bookings)
Double bookings found:  ${result.doubleBookings}
Failed requests:        ${failureLines.length ? '\n' + failureLines.join('\n') : 'none'}
95th percentile:        ${p95.toFixed(0)} ms (${durations.length} requests)
Total run time:         ${totalSeconds.toFixed(1)} s

Users who saw no free seats and stopped: ${foundNoFreeSeats}`);

if (result.doubleBookings > 0 || result.seatsBooked !== result.seatsMarkedBooked) {
  console.error('\nFAILED: the bookings in the database are not consistent');
  process.exitCode = 1;
}
