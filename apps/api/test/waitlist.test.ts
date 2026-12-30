import { setTimeout as sleep } from 'node:timers/promises';
import { expect, test } from 'vitest';
import { type AvailableSeat, chooseSeats } from '../src/waitlist/choose-seats.js';
import { HoldsService } from '../src/holds/holds.service.js';
import { ExpiryWorker } from '../src/holds/expiry.worker.js';
import { WaitlistService } from '../src/waitlist/waitlist.service.js';
import { WaitlistWorker } from '../src/waitlist/waitlist.worker.js';
import { api, hold, newEvent, uniqueUser } from './helpers.js';
import { useIsolatedDb } from './isolated-db.js';

const { db } = useIsolatedDb();
const holds = new HoldsService();
const waitlist = new WaitlistService(db);
const [worker, worker2] = [new WaitlistWorker(db), new WaitlistWorker(db)];
const drain = async (w = worker) => { while (await w.runOnce()); };

const createHold = (eventId: string, user: string, seatIds: string[]) =>
  db.transaction((tx) => holds.create(tx, eventId, user, seatIds));
const cancel = (holdId: string, user: string) => db.transaction((tx) => holds.cancel(tx, holdId, user));
const join = (eventId: string, user: string, count: number, section = 'B') =>
  waitlist.join(eventId, user, { section, count });

/** Books every seat of section B except the listed ones, which stay free. */
const bookAllExcept = (eventId: string, free: string[]) =>
  db.pool.query(
    `WITH owner AS (
       INSERT INTO holds (event_id, user_id, status, created_at, expires_at)
       VALUES ($1, 'owner', 'confirmed', now(), now()) RETURNING id)
     UPDATE seats SET status = 'booked', hold_id = (SELECT id FROM owner)
     WHERE event_id = $1 AND section = 'B' AND NOT seat_id = ANY($2)`,
    [eventId, free],
  );

const seatStatus = async (eventId: string, seatIds: string[]) => {
  const { rows } = await db.pool.query(
    'SELECT status FROM seats WHERE event_id = $1 AND seat_id = ANY($2) ORDER BY row, number', [eventId, seatIds]);
  return rows.map((row) => row.status);
};
const offeredTo = async (eventId: string) => {
  const { rows } = await db.pool.query(
    `SELECT user_id, ARRAY(SELECT seat_id FROM hold_seats WHERE hold_id = h.id ORDER BY seat_id) AS seats
     FROM holds h WHERE event_id = $1 AND from_waitlist ORDER BY created_at`, [eventId]);
  return rows.map((row) => [row.user_id, ...row.seats]);
};

test('without a waitlist, released seats are free at once', async () => {
  const eventId = await newEvent(db.pool);
  const { holdId } = await createHold(eventId, 'ali', ['B-1-1', 'C-1-1']);
  await join(eventId, 'sara', 1, 'C');
  await cancel(holdId, 'ali');
  // Each section is decided on its own: nobody waits for B, Sara waits for C.
  expect(await seatStatus(eventId, ['B-1-1'])).toEqual(['free']);
  expect(await seatStatus(eventId, ['C-1-1'])).toEqual(['releasing']);
});

test('with a waitlist, released seats are reserved for it, also after an expiry', async () => {
  const eventId = await newEvent(db.pool);
  await bookAllExcept(eventId, ['B-1-1', 'B-1-2']);
  const { holdId } = await createHold(eventId, 'ali', ['B-1-1', 'B-1-2']);
  await join(eventId, 'sara', 2);
  await db.pool.query('UPDATE holds SET expires_at = now() WHERE id = $1', [holdId]);
  await new ExpiryWorker(db).runOnce();

  await expect(createHold(eventId, 'quick', ['B-1-1'])).rejects.toMatchObject({ code: 'SEAT_UNAVAILABLE' });
  await drain();
  expect(await offeredTo(eventId)).toEqual([['sara', 'B-1-1', 'B-1-2']]);
  const offer = await db.pool.query(
    `SELECT extract(epoch FROM expires_at - created_at)::int AS seconds FROM holds WHERE event_id = $1 AND from_waitlist`,
    [eventId],
  );
  expect(offer.rows[0].seconds).toBe(600);
});

test('the first entry that fits gets the offer, in the order people joined', async () => {
  const eventId = await newEvent(db.pool);
  const seats = ['B-1-1', 'B-1-2', 'B-1-3'];
  await bookAllExcept(eventId, seats);
  const { holdId } = await createHold(eventId, 'ali', seats);
  await join(eventId, 'needs-four', 4);
  await join(eventId, 'needs-two', 2);
  await join(eventId, 'needs-two-later', 2);
  await join(eventId, 'needs-one', 1);
  await cancel(holdId, 'ali');
  await Promise.all([drain(worker), drain(worker2)]);

  expect(await offeredTo(eventId)).toEqual([['needs-two', 'B-1-1', 'B-1-2'], ['needs-one', 'B-1-3']]);
});

test('if no entry fits, the seats go back on sale', async () => {
  const eventId = await newEvent(db.pool);
  await bookAllExcept(eventId, ['B-1-1']);
  const { holdId } = await createHold(eventId, 'ali', ['B-1-1']);
  const entry = await join(eventId, 'needs-two', 2);
  await cancel(holdId, 'ali');
  await drain();
  expect(await seatStatus(eventId, ['B-1-1'])).toEqual(['free']);
  expect((await waitlist.list('needs-two')).find((e) => e.entryId === entry.entryId)).toMatchObject({ position: 1 });
});

test('a waiting user with an active hold is skipped and keeps their place', async () => {
  const eventId = await newEvent(db.pool);
  await bookAllExcept(eventId, ['B-1-1']);
  const { holdId } = await createHold(eventId, 'ali', ['B-1-1']);
  await createHold(eventId, 'busy', ['A-1-1']);
  await join(eventId, 'busy', 1);
  await join(eventId, 'next', 1);
  await cancel(holdId, 'ali');
  await drain();
  expect(await offeredTo(eventId)).toEqual([['next', 'B-1-1']]);
  expect((await waitlist.list('busy')).find((e) => e.position)).toMatchObject({ status: 'waiting', position: 1 });
});

test('an offer that is not used goes to the next person, and nobody gets two', async () => {
  const eventId = await newEvent(db.pool);
  await bookAllExcept(eventId, ['B-1-1']);
  const { holdId } = await createHold(eventId, 'ali', ['B-1-1']);
  await join(eventId, 'first', 1);
  await join(eventId, 'second', 1);
  await cancel(holdId, 'ali');
  await drain();
  await db.pool.query(`UPDATE holds SET expires_at = now() WHERE event_id = $1 AND status = 'active'`, [eventId]);
  while (await new ExpiryWorker(db).runOnce());
  await drain();
  expect(await offeredTo(eventId)).toEqual([['first', 'B-1-1'], ['second', 'B-1-1']]);
});

test('seats are chosen next to each other, preferring released ones', () => {
  const seat = (row: number, number: number, status: AvailableSeat['status'] = 'releasing') =>
    ({ seatId: `B-${row}-${number}`, row, number, status });
  expect(chooseSeats([seat(1, 1), seat(1, 3), seat(2, 9), seat(2, 10)], 2)).toEqual(['B-2-9', 'B-2-10']);
  expect(chooseSeats([seat(1, 1, 'free'), seat(1, 2, 'free'), seat(3, 4), seat(3, 5)], 2)).toEqual(['B-3-4', 'B-3-5']);
  expect(chooseSeats([seat(1, 10), seat(2, 1)], 2)).toEqual(['B-1-10', 'B-2-1']); // different rows
  expect(chooseSeats([seat(1, 1, 'free'), seat(2, 5)], 1)).toEqual(['B-2-5']);
});

test('through the API: join, get an offer from a running worker, confirm it', async () => {
  const eventId = await newEvent(); // in the database of the running services
  const [ali, sara] = [uniqueUser('ali'), uniqueUser('sara')];
  const { body: aliHold } = await hold(ali, eventId, ['B-1-1', 'B-1-2']);

  const joined = await api(sara, 'POST', `/events/${eventId}/waitlist`, { section: 'B', count: 2 });
  expect(joined.status).toBe(201);
  expect(joined.body).toMatchObject({ section: 'B', count: 2, status: 'waiting', position: 1 });
  const again = await api(sara, 'POST', `/events/${eventId}/waitlist`, { section: 'B', count: 1 });
  expect([again.status, again.body.error.code]).toEqual([409, 'ALREADY_ON_WAITLIST']);
  for (const bad of [{ section: 'Z', count: 1 }, { section: 'B', count: 7 }, { section: 'B', count: 1.5 }, {}]) {
    expect((await api(sara, 'POST', `/events/${eventId}/waitlist`, bad)).status).toBe(400);
  }

  expect((await api(ali, 'DELETE', `/holds/${aliHold.holdId}`)).status).toBe(204);
  let me = (await api(sara, 'GET', '/me')).body;
  for (let i = 0; i < 40 && !me.activeHold; i++) {
    await sleep(50);
    me = (await api(sara, 'GET', '/me')).body;
  }
  expect(me.activeHold).toMatchObject({ fromWaitlist: true, seatIds: ['B-1-1', 'B-1-2'] });
  expect(me.waitlist).toMatchObject([{ entryId: joined.body.entryId, status: 'offered', position: null }]);
  expect((await api(sara, 'DELETE', `/waitlist/${joined.body.entryId}`)).status).toBe(409);

  const booked = await api(sara, 'POST', `/holds/${me.activeHold.holdId}/confirm`);
  expect(booked.status).toBe(200);
  me = (await api(sara, 'GET', '/me')).body;
  expect(me).toMatchObject({ activeHold: null, bookings: [{ bookingId: booked.body.bookingId, seatIds: ['B-1-1', 'B-1-2'] }] });
});

test('leaving the waitlist moves the others up', async () => {
  const eventId = await newEvent();
  const [ali, sara] = [uniqueUser('ali'), uniqueUser('sara')];
  const path = `/events/${eventId}/waitlist`;
  const first = await api(ali, 'POST', path, { section: 'A', count: 1 });
  const second = await api(sara, 'POST', path, { section: 'A', count: 1 });
  expect(second.body.position).toBe(2);
  expect((await api(sara, 'DELETE', `/waitlist/${first.body.entryId}`)).status).toBe(404);
  expect((await api(ali, 'DELETE', `/waitlist/${first.body.entryId}`)).status).toBe(204);
  expect((await api(sara, 'GET', '/me')).body.waitlist[0].position).toBe(1);
});
