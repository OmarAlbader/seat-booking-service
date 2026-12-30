const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';
export const EVENT_ID = 'summer-concert';

export interface EventInfo {
  id: string;
  name: string;
  startsAt: string;
  timezone: string;
  sections: string[];
}

export interface Seat {
  seatId: string;
  section: string;
  row: number;
  number: number;
  status: 'free' | 'held' | 'booked' | 'mine';
}

export interface Me {
  activeHold: { holdId: string; seatIds: string[]; expiresAt: string; fromWaitlist: boolean } | null;
  bookings: { bookingId: string; seatIds: string[] }[];
  waitlist: {
    entryId: string;
    section: string;
    count: number;
    status: 'waiting' | 'offered';
    position: number | null;
  }[];
  serverTime: string;
}

export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly unavailable: string[] = [],
    readonly retryAfterSeconds = 0,
  ) {
    super(code);
  }
}

async function request<T>(user: string, method: string, path: string, body?: unknown, key?: string): Promise<T> {
  const response = await fetch(API_URL + path, {
    method,
    cache: 'no-store',
    headers: {
      // Headers cannot carry Arabic letters, so the API expects the name percent-encoded.
      'X-User-Id': encodeURIComponent(user),
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(key ? { 'Idempotency-Key': key } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError('NETWORK');
  });
  if (response.ok) return (response.status === 204 ? undefined : await response.json()) as T;

  const error = await response.json().then((json) => json.error, () => undefined);
  throw new ApiError(
    error?.code ?? 'INTERNAL_ERROR',
    error?.unavailable,
    Number(response.headers.get('Retry-After') ?? 0),
  );
}

/** If the connection drops, we cannot know whether the request worked. The same key makes one retry safe. */
async function safePost<T>(user: string, path: string, body?: unknown): Promise<T> {
  const key = crypto.randomUUID();
  try {
    return await request<T>(user, 'POST', path, body, key);
  } catch (error) {
    if (error instanceof ApiError && error.code === 'NETWORK') return request<T>(user, 'POST', path, body, key);
    throw error;
  }
}

export const getEvent = (user: string) => request<EventInfo>(user, 'GET', `/events/${EVENT_ID}`);
export const getSeats = (user: string) => request<Seat[]>(user, 'GET', `/events/${EVENT_ID}/seats`);
export const getMe = (user: string) => request<Me>(user, 'GET', '/me');
export const holdSeats = (user: string, seatIds: string[]) =>
  safePost<{ holdId: string }>(user, `/events/${EVENT_ID}/holds`, { seatIds });
export const confirmHold = (user: string, holdId: string) => safePost<void>(user, `/holds/${holdId}/confirm`);
export const cancelHold = (user: string, holdId: string) => request<void>(user, 'DELETE', `/holds/${holdId}`);
export const joinWaitlist = (user: string, section: string, count: number) =>
  request<void>(user, 'POST', `/events/${EVENT_ID}/waitlist`, { section, count });
export const leaveWaitlist = (user: string, entryId: string) => request<void>(user, 'DELETE', `/waitlist/${entryId}`);
