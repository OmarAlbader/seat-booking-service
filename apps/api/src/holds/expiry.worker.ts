import { Injectable } from '@nestjs/common';
import { Db } from '../common/db.js';
import { releaseHold } from './hold-seats.js';

@Injectable()
export class ExpiryWorker {
  constructor(private readonly db: Db) {}

  /**
   * Expires one overdue hold. Returns false when there is nothing to do.
   * SKIP LOCKED makes each worker take a different hold. If a worker crashes,
   * Postgres undoes its transaction and the hold is still there for the next one.
   */
  runOnce(): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const { rows } = await tx.query<{ id: string }>(
        `SELECT id FROM holds WHERE status = 'active' AND expires_at <= now()
         ORDER BY expires_at LIMIT 1 FOR UPDATE SKIP LOCKED`,
      );
      if (!rows[0]) return false;
      await releaseHold(tx, rows[0].id, 'expired');
      return true;
    });
  }
}
