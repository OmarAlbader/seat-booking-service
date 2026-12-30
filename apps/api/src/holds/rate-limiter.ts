import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ApiError } from '../common/errors.js';
import { RedisClient } from '../common/redis.js';

const LIMIT = 10;
const WINDOW_MS = 60_000;

/**
 * Remembers when each request of the last minute was made. Redis runs a script
 * as one step, so two API instances can never both take the last place.
 * Returns 0 if the request is allowed, otherwise the wait in milliseconds.
 */
const SCRIPT = `
local time = redis.call('TIME')
local now = time[1] * 1000 + math.floor(time[2] / 1000)
local window = tonumber(ARGV[2])
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - window)
if redis.call('ZCARD', KEYS[1]) < tonumber(ARGV[1]) then
  redis.call('ZADD', KEYS[1], now, ARGV[3])
  redis.call('PEXPIRE', KEYS[1], window)
  return 0
end
local oldest = redis.call('ZRANGE', KEYS[1], 0, 0, 'WITHSCORES')
return math.max(1, oldest[2] + window - now)
`;

@Injectable()
export class RateLimiter {
  constructor(private readonly redis: RedisClient) {}

  /** R8: at most 10 hold requests per user in any 60 seconds, over all API instances. */
  async check(userId: string): Promise<void> {
    let waitMs: number;
    try {
      waitMs = Number(
        await this.redis.client.eval(SCRIPT, 1, `hold-requests:${userId}`, LIMIT, WINDOW_MS, randomUUID()),
      );
    } catch (error) {
      // Without Redis we cannot enforce the limit, so we refuse new holds.
      console.error('Rate limiter is unavailable:', (error as Error).message);
      throw new ApiError('SERVICE_UNAVAILABLE', 'Holding seats is not possible right now, try again soon');
    }
    if (waitMs > 0) {
      const seconds = Math.ceil(waitMs / 1000);
      throw new ApiError('RATE_LIMITED', `Too many requests, try again in ${seconds} seconds`, {}, {
        'Retry-After': String(seconds),
      });
    }
  }
}
