import { Module } from '@nestjs/common';
import { Db } from './common/db.js';
import { Idempotency } from './common/idempotency.js';
import { RedisClient } from './common/redis.js';
import { EventsController } from './events/events.controller.js';
import { EventsService } from './events/events.service.js';
import { HealthController } from './health.controller.js';
import { HoldsController } from './holds/holds.controller.js';
import { HoldsService } from './holds/holds.service.js';
import { RateLimiter } from './holds/rate-limiter.js';
import { MeController } from './me.controller.js';
import { WaitlistController } from './waitlist/waitlist.controller.js';
import { WaitlistService } from './waitlist/waitlist.service.js';

@Module({
  controllers: [HealthController, EventsController, HoldsController, WaitlistController, MeController],
  providers: [{ provide: Db, useFactory: () => Db.connect() }, RedisClient, EventsService, HoldsService, WaitlistService, Idempotency, RateLimiter],
})
export class AppModule {}
