import { expect, test } from 'vitest';
import { api, hold, newEvent, uniqueUser } from './helpers.js';

test('T4: 15 hold requests at once over both API instances, exactly 10 are accepted', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const responses = await Promise.all(
    Array.from({ length: 15 }, (_, i) => hold(user, eventId, [`A-${1 + Math.floor(i / 10)}-${1 + (i % 10)}`])),
  );
  const limited = responses.filter((r) => r.status === 429);
  expect(limited).toHaveLength(5);
  // "Accepted" means not limited. Only one of them can get a hold, because of R2.
  expect(responses.filter((r) => r.status === 201)).toHaveLength(1);
  expect(responses.filter((r) => r.status === 409)).toHaveLength(9);
  for (const response of limited) {
    expect(response.body.error.code).toBe('RATE_LIMITED');
    const seconds = Number(response.headers.get('Retry-After'));
    expect(Number.isInteger(seconds) && seconds >= 1 && seconds <= 60).toBe(true);
  }
  expect(new Set(responses.map((r) => r.instance))).toEqual(new Set(['api1', 'api2']));
});

test('T4: with a cancel after each hold, the first 10 succeed and the other 5 are limited', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const statuses: number[] = [];
  for (let i = 0; i < 15; i++) {
    const response = await hold(user, eventId, ['A-1-1']);
    statuses.push(response.status);
    if (response.status === 201) await api(user, 'DELETE', `/holds/${response.body.holdId}`);
  }
  expect(statuses).toEqual([...Array(10).fill(201), ...Array(5).fill(429)]);
  expect((await hold(uniqueUser(), eventId, ['A-1-1'])).status).toBe(201); // other users are not affected
});
