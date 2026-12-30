import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { config } from './common/config.js';
import { WorkerModule } from './worker.module.js';

const app = await NestFactory.createApplicationContext(WorkerModule, { logger: ['error', 'warn'] });
app.enableShutdownHooks();
console.log(`Worker ${config.instanceId} started`);
