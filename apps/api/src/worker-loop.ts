import { setTimeout as sleep } from 'node:timers/promises';
import { BeforeApplicationShutdown, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Idempotency } from './common/idempotency.js';
import { ExpiryWorker } from './holds/expiry.worker.js';
import { WaitlistWorker } from './waitlist/waitlist.worker.js';

const POLL_INTERVAL_MS = 500;
const CLEANUP_INTERVAL_MS = 60_000;

/** Does all available work, waits half a second, and starts again. */
@Injectable()
export class WorkerLoop implements OnApplicationBootstrap, BeforeApplicationShutdown {
  private running = true;
  private nextCleanup = 0;
  private finished?: Promise<void>;

  constructor(
    private readonly expiry: ExpiryWorker,
    private readonly waitlist: WaitlistWorker,
    private readonly idempotency: Idempotency,
  ) {}

  onApplicationBootstrap(): void {
    this.finished = this.run();
  }

  /** Finishes the current piece of work before the database connection closes. */
  async beforeApplicationShutdown(): Promise<void> {
    this.running = false;
    await this.finished;
  }

  private async run(): Promise<void> {
    while (this.running) {
      await this.drain(() => this.expiry.runOnce());
      await this.drain(() => this.waitlist.runOnce());
      await this.drain(() => this.cleanUp());
      await sleep(POLL_INTERVAL_MS);
    }
  }

  private async cleanUp(): Promise<boolean> {
    if (Date.now() < this.nextCleanup) return false;
    this.nextCleanup = Date.now() + CLEANUP_INTERVAL_MS;
    await this.idempotency.deleteOldKeys();
    return false;
  }

  private async drain(runOnce: () => Promise<boolean>): Promise<void> {
    try {
      while (this.running && (await runOnce()));
    } catch (error) {
      console.error('Background work failed, will retry:', error);
    }
  }
}
