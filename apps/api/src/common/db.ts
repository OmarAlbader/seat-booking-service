import { OnApplicationShutdown } from '@nestjs/common';
import pg from 'pg';
import { config } from './config.js';

export type Tx = pg.PoolClient;

const DEADLOCK_DETECTED = '40P01';
const MAX_ATTEMPTS = 3;

export class Db implements OnApplicationShutdown {
  constructor(readonly pool: pg.Pool) {}

  static connect(connectionString = config.databaseUrl, max = config.poolSize): Db {
    const pool = new pg.Pool({
      connectionString,
      max,
      connectionTimeoutMillis: 10_000,
      // A process that hangs mid-transaction loses its locks after 10 seconds.
      idle_in_transaction_session_timeout: 10_000,
    });
    // Without a listener, a dropped idle connection would crash the process.
    pool.on('error', (error) => console.error('Idle database connection failed:', error.message));
    return new Db(pool);
  }

  /**
   * Runs `work` in one READ COMMITTED transaction: all of it is saved, or none.
   * Locks are always taken in the same order, so deadlocks are not expected.
   * If one happens anyway, Postgres has rolled us back and it is safe to retry.
   */
  async transaction<T>(work: (tx: Tx) => Promise<T>): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      const tx = await this.pool.connect();
      let broken: Error | undefined;
      try {
        await tx.query('BEGIN');
        const result = await work(tx);
        await tx.query('COMMIT');
        return result;
      } catch (error) {
        await tx.query('ROLLBACK').catch((e: Error) => (broken = e));
        const isDeadlock = (error as { code?: string }).code === DEADLOCK_DETECTED;
        if (!isDeadlock || attempt === MAX_ATTEMPTS) throw error;
      } finally {
        // A connection that could not roll back must not go back in the pool.
        tx.release(broken);
      }
    }
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
