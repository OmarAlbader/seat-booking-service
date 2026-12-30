import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import { Redis } from 'ioredis';
import { config } from './config.js';

@Injectable()
export class RedisClient implements OnApplicationShutdown {
  // Fail fast when Redis is down, so requests do not hang.
  readonly client = new Redis(config.redisUrl, {
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    commandTimeout: 2_000,
  });

  constructor() {
    this.client.on('error', (error: Error) => console.error('Redis:', error.message));
  }

  onApplicationShutdown(): void {
    this.client.disconnect();
  }
}
