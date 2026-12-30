import { Module } from '@nestjs/common';
import { Db } from './common/db.js';

@Module({ providers: [Db] })
export class WorkerModule {}
