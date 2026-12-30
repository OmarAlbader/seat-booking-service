import { Module } from '@nestjs/common';
import { Db } from './common/db.js';
import { RedisClient } from './common/redis.js';
import { HealthController } from './health.controller.js';

@Module({
  controllers: [HealthController],
  providers: [Db, RedisClient],
})
export class AppModule {}
