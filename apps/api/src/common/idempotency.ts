import { createHash } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { Db, type Tx } from './db.js';
import { ApiError } from './errors.js';

const MAX_KEY_LENGTH = 255;

export interface Reply {
  status: number;
  body: unknown;
}

interface StoredReply {
  requestHash: string;
  status: number;
  body: string;
}

/**
 * R9: remembers the first response for each user and Idempotency-Key.
 * The key is saved in the same transaction as the work, so there is never
 * a hold without its saved response, or the other way round.
 */
@Injectable()
export class Idempotency {
  constructor(private readonly db: Db) {}

  /** The saved response for this request, if there is one. */
  async findReply(request: Request, userId: string): Promise<Reply | undefined> {
    const key = keyOf(request);
    if (!key) return undefined;
    const { rows } = await this.db.pool.query<StoredReply>(
      `SELECT request_hash AS "requestHash", status_code AS status, body FROM idempotency_keys
       WHERE user_id = $1 AND key = $2 AND created_at > now() - interval '24 hours'`,
      [userId, key],
    );
    return rows[0] && replay(rows[0], hashOf(request));
  }

  /** Runs `work` in a transaction and saves its response under the key, if one was sent. */
  async run(request: Request, userId: string, status: number, work: (tx: Tx) => Promise<unknown>): Promise<Reply> {
    const key = keyOf(request);
    if (!key) return { status, body: await this.db.transaction(work) };
    const hash = hashOf(request);

    return this.db.transaction(async (tx) => {
      // If the same key is being used right now, this waits until that request is
      // finished. A key older than 24 hours is taken over as if it were new.
      const { rowCount: isFirst } = await tx.query(
        `INSERT INTO idempotency_keys AS k (user_id, key, request_hash, created_at) VALUES ($1, $2, $3, now())
         ON CONFLICT (user_id, key) DO UPDATE SET request_hash = excluded.request_hash, created_at = excluded.created_at
         WHERE k.created_at <= now() - interval '24 hours'`,
        [userId, key, hash],
      );
      if (!isFirst) {
        const { rows } = await tx.query<StoredReply>(
          `SELECT request_hash AS "requestHash", status_code AS status, body FROM idempotency_keys
           WHERE user_id = $1 AND key = $2`,
          [userId, key],
        );
        return replay(rows[0]!, hash);
      }

      const reply = await runAndCatchRefusal(tx, status, work);
      await tx.query('UPDATE idempotency_keys SET status_code = $3, body = $4 WHERE user_id = $1 AND key = $2', [
        userId,
        key,
        reply.status,
        JSON.stringify(reply.body),
      ]);
      return reply;
    });
  }

  async deleteOldKeys(): Promise<void> {
    await this.db.pool.query(`DELETE FROM idempotency_keys WHERE created_at <= now() - interval '24 hours'`);
  }
}

/**
 * A refusal such as "seat taken" is a real answer, so it is saved and repeated.
 * Invalid requests and crashes are not saved: the client may fix them and retry.
 */
async function runAndCatchRefusal(tx: Tx, status: number, work: (tx: Tx) => Promise<unknown>): Promise<Reply> {
  await tx.query('SAVEPOINT before_work');
  try {
    return { status, body: await work(tx) };
  } catch (error) {
    if (!(error instanceof ApiError) || ![404, 409].includes(error.status)) throw error;
    await tx.query('ROLLBACK TO SAVEPOINT before_work');
    return { status: error.status, body: error.body };
  }
}

function replay(stored: StoredReply, hash: string): Reply {
  if (stored.requestHash !== hash) {
    throw new ApiError('IDEMPOTENCY_KEY_REUSED', 'This Idempotency-Key was already used for a different request');
  }
  return { status: stored.status, body: JSON.parse(stored.body) };
}

function keyOf(request: Request): string | undefined {
  const key = request.header('Idempotency-Key');
  if (key && key.length > MAX_KEY_LENGTH) {
    throw new ApiError('INVALID_REQUEST', `Idempotency-Key can have at most ${MAX_KEY_LENGTH} characters`);
  }
  return key || undefined;
}

function hashOf(request: Request): string {
  const content = [request.method, request.path, JSON.stringify(request.body ?? null)].join('\n');
  return createHash('sha256').update(content).digest('hex');
}
