import { Module } from '@nestjs/common';
import { Db } from './common/db.js';
import { RedisClient } from './common/redis.js';
import { EventsController } from './events/events.controller.js';
import { EventsService } from './events/events.service.js';
import { HealthController } from './health.controller.js';
import { HoldsController } from './holds/holds.controller.js';
import { HoldsService } from './holds/holds.service.js';

@Module({
  controllers: [HealthController, EventsController, HoldsController],
  providers: [{ provide: Db, useFactory: () => Db.connect() }, RedisClient, EventsService, HoldsService],
})
export class AppModule {}
