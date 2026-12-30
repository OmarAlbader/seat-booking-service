import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll } from 'vitest';
import { config } from '../src/common/config.js';

export const API_URL = process.env.API_URL ?? 'http://localhost:8080';

/** The database the running services use. */
export const db = new pg.Pool({ connectionString: config.databaseUrl, max: 5 });
afterAll(() => db.end());

export const uniqueUser = (name = 'user') => `${name}-${randomUUID().slice(0, 8)}`;

/** Every test gets its own event with 500 free seats, so tests never disturb each other. */
export async function newEvent(pool: pg.Pool = db): Promise<string> {
  const id = `test-${randomUUID()}`;
  await pool.query(`SELECT create_event($1, 'Test event', now() + interval '30 days', 'Asia/Amman')`, [id]);
  return id;
}

export interface ApiResponse {
  status: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
  headers: Headers;
  instance: string | null;
}

export async function api(
  user: string,
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
): Promise<ApiResponse> {
  const response = await fetch(API_URL + path, {
    method,
    headers: { 'X-User-Id': user, 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return {
    status: response.status,
    body: text ? JSON.parse(text) : undefined,
    headers: response.headers,
    instance: response.headers.get('X-Instance-Id'),
  };
}

export const hold = (user: string, eventId: string, seatIds: unknown, headers?: Record<string, string>) =>
  api(user, 'POST', `/events/${eventId}/holds`, { seatIds }, headers);
