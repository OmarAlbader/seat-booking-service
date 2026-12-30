import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { Db } from './common/db.js';
import { RedisClient } from './common/redis.js';

@Controller('health')
export class HealthController {
  constructor(
    private readonly db: Db,
    private readonly redis: RedisClient,
  ) {}

  @Get()
  async health(@Res({ passthrough: true }) response: Response) {
    const [database, redis] = await Promise.all([
      isUp(this.db.pool.query('SELECT 1')),
      isUp(this.redis.client.ping()),
    ]);
    const ok = database === 'up' && redis === 'up';
    response.status(ok ? 200 : 503);
    return { status: ok ? 'ok' : 'degraded', database, redis };
  }
}

async function isUp(check: Promise<unknown>): Promise<'up' | 'down'> {
  return check.then(() => 'up' as const, () => 'down' as const);
}
