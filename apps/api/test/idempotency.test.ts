import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { api, db, hold, newEvent, uniqueUser } from './helpers.js';

const newKey = () => ({ 'Idempotency-Key': randomUUID() });
const holdsIn = async (eventId: string) =>
  (await db.query('SELECT count(*)::int AS n FROM holds WHERE event_id = $1', [eventId])).rows[0].n;

test('T5: the same hold request twice gives one hold and identical responses', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const key = newKey();
  const first = await hold(user, eventId, ['A-1-1', 'A-1-2'], key);
  const second = await hold(user, eventId, ['A-1-1', 'A-1-2'], key);
  expect(first.status).toBe(201);
  expect(second.status).toBe(201);
  expect(JSON.stringify(second.body)).toBe(JSON.stringify(first.body));
  expect(await holdsIn(eventId)).toBe(1);
});

test('T5: the same request 5 times at the same moment also gives one hold', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const key = newKey();
  const responses = await Promise.all(Array.from({ length: 5 }, () => hold(user, eventId, ['A-1-1'], key)));
  expect(responses.map((r) => r.status)).toEqual([201, 201, 201, 201, 201]);
  expect(new Set(responses.map((r) => JSON.stringify(r.body))).size).toBe(1);
  expect(await holdsIn(eventId)).toBe(1);
});

test('the same key with a different body answers 422', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const key = newKey();
  await hold(user, eventId, ['A-1-1'], key);
  const reused = await hold(user, eventId, ['A-1-2'], key);
  expect([reused.status, reused.body.error.code]).toEqual([422, 'IDEMPOTENCY_KEY_REUSED']);
  expect((await hold(uniqueUser(), eventId, ['A-1-2'], key)).status).toBe(201); // keys belong to a user
});

test('a 409 is replayed too, even after the seat became free', async () => {
  const eventId = await newEvent();
  const [ali, sara] = [uniqueUser('ali'), uniqueUser('sara')];
  const { body } = await hold(ali, eventId, ['A-1-1']);
  const key = newKey();
  const first = await hold(sara, eventId, ['A-1-1'], key);
  expect(first.status).toBe(409);
  await api(ali, 'DELETE', `/holds/${body.holdId}`);
  const second = await hold(sara, eventId, ['A-1-1'], key);
  expect([second.status, second.body]).toEqual([409, first.body]);
  expect((await hold(sara, eventId, ['A-1-1'], newKey())).status).toBe(201);
});

test('a confirm can be repeated safely', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const { body } = await hold(user, eventId, ['A-1-1']);
  const key = newKey();
  const confirm = () => api(user, 'POST', `/holds/${body.holdId}/confirm`, undefined, key);
  const [first, second] = await Promise.all([confirm(), confirm()]);
  expect([first.status, second.status]).toEqual([200, 200]);
  expect(second.body).toEqual(first.body);
  const without = await api(user, 'POST', `/holds/${body.holdId}/confirm`);
  expect(without.body.error.code).toBe('HOLD_NOT_ACTIVE');
});

test('repeats do not use up the rate limit, and a 429 is not stored', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const key = newKey();
  const first = await hold(user, eventId, ['A-1-1'], key);
  for (let i = 0; i < 12; i++) expect((await hold(user, eventId, ['A-1-1'], key)).body).toEqual(first.body);
  const limitedKey = newKey();
  const others = [];
  for (let i = 0; i < 10; i++) others.push((await hold(user, eventId, ['A-1-2'], i === 9 ? limitedKey : {})).status);
  expect(others).toEqual([...Array(9).fill(409), 429]);
  const { rows } = await db.query('SELECT 1 FROM idempotency_keys WHERE key = $1', [limitedKey['Idempotency-Key']]);
  expect(rows).toHaveLength(0);
});

test('a key can be used again after 24 hours', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const key = newKey();
  const { body } = await hold(user, eventId, ['A-1-1'], key);
  await api(user, 'DELETE', `/holds/${body.holdId}`);
  await db.query(`UPDATE idempotency_keys SET created_at = now() - interval '25 hours' WHERE user_id = $1`, [user]);
  const later = await hold(user, eventId, ['A-1-2'], key);
  expect(later.status).toBe(201);
});
