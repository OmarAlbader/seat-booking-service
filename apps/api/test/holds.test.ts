import { expect, test } from 'vitest';
import { api, db, hold, newEvent, uniqueUser } from './helpers.js';

test('T1: 200 users want the same seat at the same moment, exactly one gets it', async () => {
  const eventId = await newEvent();
  const users = Array.from({ length: 200 }, () => uniqueUser());

  const responses = await Promise.all(users.map((user) => hold(user, eventId, ['B-4-7'])));

  expect(responses.filter((r) => r.status === 201)).toHaveLength(1);
  const losers = responses.filter((r) => r.status === 409);
  expect(losers).toHaveLength(199);
  for (const loser of losers) {
    expect(loser.body.error).toMatchObject({ code: 'SEAT_UNAVAILABLE', unavailable: ['B-4-7'] });
  }
  expect(new Set(responses.map((r) => r.instance))).toEqual(new Set(['api1', 'api2']));

  const { rows } = await db.query('SELECT count(*)::int AS holds FROM holds WHERE event_id = $1', [eventId]);
  expect(rows[0].holds).toBe(1);
});

test('users asking for overlapping seats in different orders never deadlock or share a seat', async () => {
  const eventId = await newEvent();
  const seats = ['A-1-1', 'A-1-2', 'A-1-3', 'A-1-4', 'A-1-5', 'A-1-6'];
  const responses = await Promise.all(
    Array.from({ length: 60 }, (_, i) => {
      const start = i % 6;
      const wanted = [...seats.slice(start), ...seats.slice(0, start)].slice(0, 3);
      return hold(uniqueUser(), eventId, i % 2 ? wanted : wanted.reverse());
    }),
  );
  expect(responses.every((r) => r.status === 201 || r.status === 409)).toBe(true);
  const given = responses.filter((r) => r.status === 201).flatMap((r) => r.body.seatIds);
  expect(given.length).toBeGreaterThan(0);
  expect(new Set(given).size).toBe(given.length);
});

test('a hold is all or nothing and lasts 10 minutes', async () => {
  const eventId = await newEvent();
  const [ali, sara] = [uniqueUser('ali'), uniqueUser('sara')];

  const first = await hold(ali, eventId, ['A-1-2']);
  expect(first.status).toBe(201);
  expect(first.body).toMatchObject({ seatIds: ['A-1-2'], status: 'active' });

  const second = await hold(sara, eventId, ['A-1-1', 'A-1-2', 'A-1-3']);
  expect(second.status).toBe(409);
  expect(second.body.error.unavailable).toEqual(['A-1-2']);

  const seatsFor = async (user: string) => {
    const { body } = await api(user, 'GET', `/events/${eventId}/seats`);
    return new Map(body.map((s: { seatId: string; status: string }) => [s.seatId, s.status]));
  };
  const seenByAli = await seatsFor(ali);
  expect(seenByAli.size).toBe(500);
  expect(seenByAli.get('A-1-2')).toBe('mine');
  const seenBySara = await seatsFor(sara);
  expect(seenBySara.get('A-1-1')).toBe('free');
  expect(seenBySara.get('A-1-2')).toBe('held');

  const { rows } = await db.query(
    `SELECT extract(epoch FROM expires_at - created_at)::int AS seconds FROM holds WHERE id = $1`,
    [first.body.holdId],
  );
  expect(rows[0].seconds).toBe(600);
});

test('a user has at most one active hold, even with simultaneous requests', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const responses = await Promise.all(
    Array.from({ length: 8 }, (_, i) => hold(user, eventId, [`C-1-${i + 1}`])),
  );
  expect(responses.filter((r) => r.status === 201)).toHaveLength(1);
  const codes = responses.filter((r) => r.status !== 201).map((r) => r.body.error.code);
  expect(codes).toEqual(Array(7).fill('ACTIVE_HOLD_EXISTS'));
});

test.each([
  ['no seats', []],
  ['more than 6', ['A-1-1', 'A-1-2', 'A-1-3', 'A-1-4', 'A-1-5', 'A-1-6', 'A-1-7']],
  ['unknown seat', ['Z-1-1']],
  ['duplicates', ['A-1-1', 'A-1-1']],
  ['not a list', 'A-1-1'],
  ['not strings', [1]],
])('rejects invalid seats: %s', async (_name, seatIds) => {
  const response = await hold(uniqueUser(), await newEvent(), seatIds);
  expect(response.status).toBe(400);
  expect(response.body.error.code).toBe('INVALID_REQUEST');
});

test('needs a valid user id and an existing event', async () => {
  const eventId = await newEvent();
  expect((await hold('', eventId, ['A-1-1'])).status).toBe(400);
  expect((await hold('x'.repeat(51), eventId, ['A-1-1'])).status).toBe(400);
  expect((await hold(encodeURIComponent('ليلى'.repeat(12)), eventId, ['A-1-1'])).status).toBe(201);
  expect((await hold(uniqueUser(), 'nope', ['A-1-1'])).body.error.code).toBe('EVENT_NOT_FOUND');
  expect((await api(uniqueUser(), 'GET', '/events/summer-concert')).body).toEqual({
    id: 'summer-concert',
    name: 'Summer Concert',
    startsAt: '2027-06-20T17:00:00.000Z',
    timezone: 'Asia/Amman',
    sections: ['A', 'B', 'C', 'D', 'E'],
  });
});
