import { Injectable } from '@nestjs/common';
import { Db } from '../common/db.js';
import { ApiError } from '../common/errors.js';
import { isUuid } from '../common/uuid.js';

const MAX_SEATS = 6;

@Injectable()
export class WaitlistService {
  constructor(private readonly db: Db) {}

  async join(eventId: string, userId: string, body: unknown) {
    const { section, count } = (body ?? {}) as { section?: unknown; count?: unknown };
    if (!Number.isInteger(count) || (count as number) < 1 || (count as number) > MAX_SEATS) {
      throw new ApiError('INVALID_REQUEST', `count must be a whole number from 1 to ${MAX_SEATS}`);
    }

    const { rows: events } = await this.db.pool.query<{ sections: string[] }>(
      `SELECT ARRAY(SELECT section FROM sections WHERE event_id = events.id) AS sections FROM events WHERE id = $1`,
      [eventId],
    );
    if (!events[0]) throw new ApiError('EVENT_NOT_FOUND', 'This event does not exist');
    if (typeof section !== 'string' || !events[0].sections.includes(section)) {
      throw new ApiError('INVALID_REQUEST', 'This section does not exist');
    }

    const { rows } = await this.db.pool.query<{ entryId: string }>(
      `INSERT INTO waitlist_entries (event_id, section, user_id, count) VALUES ($1, $2, $3, $4)
       ON CONFLICT (event_id, section, user_id) WHERE status = 'waiting' DO NOTHING
       RETURNING id AS "entryId"`,
      [eventId, section, userId, count],
    );
    if (!rows[0]) {
      throw new ApiError('ALREADY_ON_WAITLIST', `You are already on the waitlist for section ${section}`);
    }
    const entry = (await this.list(userId)).find((item) => item.entryId === rows[0]!.entryId);
    // The entry can already be 'offered' if a worker was very quick.
    return { entryId: rows[0].entryId, section, count, status: 'waiting', position: entry?.position ?? 1 };
  }

  async leave(entryId: string, userId: string): Promise<void> {
    const notFound = new ApiError('ENTRY_NOT_FOUND', 'This waitlist entry does not exist');
    if (!isUuid(entryId)) throw notFound;
    const { rowCount } = await this.db.pool.query(
      `UPDATE waitlist_entries SET status = 'cancelled' WHERE id = $1 AND user_id = $2 AND status = 'waiting'`,
      [entryId, userId],
    );
    if (rowCount) return;

    const { rows } = await this.db.pool.query<{ status: string }>(
      'SELECT status FROM waitlist_entries WHERE id = $1 AND user_id = $2',
      [entryId, userId],
    );
    if (!rows[0]) throw notFound;
    if (rows[0].status === 'offered') {
      throw new ApiError('ENTRY_NOT_ACTIVE', 'This entry already has an offer. Cancel the hold instead');
    }
  }

  /** Position 1 is the front of the section's queue. Only waiting entries have one. */
  async list(userId: string) {
    const { rows } = await this.db.pool.query<{ entryId: string; position: number | null }>(
      `SELECT id AS "entryId", event_id AS "eventId", section, count, status,
              CASE WHEN status = 'waiting' THEN
                (SELECT count(*)::int FROM waitlist_entries ahead
                 WHERE ahead.event_id = w.event_id AND ahead.section = w.section
                   AND ahead.status = 'waiting' AND ahead.seq <= w.seq)
              END AS position
       FROM waitlist_entries w
       WHERE user_id = $1 AND status <> 'cancelled'
       ORDER BY seq`,
      [userId],
    );
    return rows;
  }
}
