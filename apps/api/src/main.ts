import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module.js';
import { config } from './common/config.js';
import { ErrorFilter } from './common/errors.js';

const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
app.enableShutdownHooks();
app.enableCors({ exposedHeaders: ['Retry-After', 'X-Instance-Id'] });
app.useGlobalFilters(new ErrorFilter());
app.use((_request: Request, response: Response, next: NextFunction) => {
  response.setHeader('X-Instance-Id', config.instanceId);
  next();
});
await app.listen(config.port);
console.log(`API ${config.instanceId} is listening on port ${config.port}`);
