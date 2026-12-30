import { setTimeout as sleep } from 'node:timers/promises';
import { BeforeApplicationShutdown, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ExpiryWorker } from './holds/expiry.worker.js';
import { WaitlistWorker } from './waitlist/waitlist.worker.js';

const POLL_INTERVAL_MS = 500;

/** Does all available work, waits half a second, and starts again. */
@Injectable()
export class WorkerLoop implements OnApplicationBootstrap, BeforeApplicationShutdown {
  private running = true;
  private finished?: Promise<void>;

  constructor(
    private readonly expiry: ExpiryWorker,
    private readonly waitlist: WaitlistWorker,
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
      await sleep(POLL_INTERVAL_MS);
    }
  }

  private async drain(runOnce: () => Promise<boolean>): Promise<void> {
    try {
      while (this.running && (await runOnce()));
    } catch (error) {
      console.error('Background work failed, will retry:', error);
    }
  }
}
