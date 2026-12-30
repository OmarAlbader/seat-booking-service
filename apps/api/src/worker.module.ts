import { Module } from '@nestjs/common';
import { Db } from './common/db.js';
import { ExpiryWorker } from './holds/expiry.worker.js';
import { WorkerLoop } from './worker-loop.js';

@Module({ providers: [{ provide: Db, useFactory: () => Db.connect() }, ExpiryWorker, WorkerLoop] })
export class WorkerModule {}
