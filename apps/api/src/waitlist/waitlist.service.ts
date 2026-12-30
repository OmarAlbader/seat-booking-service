import { Injectable } from '@nestjs/common';
import { Db } from '../common/db.js';
import { ApiError } from '../common/errors.js';
import { isUuid } from '../common/uuid.js';
import {
  cancelWaitingEntry,
  createEntry,
  findEntryStatus,
  findEventSections,
  listEntriesWithPosition,
} from './waitlist.queries.js';

const MAX_SEATS = 6;

@Injectable()
export class WaitlistService {
  constructor(private readonly db: Db) {}

  async join(eventId: string, userId: string, body: unknown) {
    const { section, count } = (body ?? {}) as { section?: unknown; count?: unknown };
    if (!Number.isInteger(count) || (count as number) < 1 || (count as number) > MAX_SEATS) {
      throw new ApiError('INVALID_REQUEST', `count must be a whole number from 1 to ${MAX_SEATS}`);
    }

    const { rows: events } = await this.db.pool.query<{ sections: string[] }>(findEventSections, [eventId]);
    if (!events[0]) throw new ApiError('EVENT_NOT_FOUND', 'This event does not exist');
    if (typeof section !== 'string' || !events[0].sections.includes(section)) {
      throw new ApiError('INVALID_REQUEST', 'This section does not exist');
    }

    const { rows } = await this.db.pool.query<{ entryId: string }>(createEntry, [eventId, section, userId, count]);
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
    const { rowCount } = await this.db.pool.query(cancelWaitingEntry, [entryId, userId]);
    if (rowCount) return;

    const { rows } = await this.db.pool.query<{ status: string }>(findEntryStatus, [entryId, userId]);
    if (!rows[0]) throw notFound;
    if (rows[0].status === 'offered') {
      throw new ApiError('ENTRY_NOT_ACTIVE', 'This entry already has an offer. Cancel the hold instead');
    }
  }

  /** Position 1 is the front of the section's queue. Only waiting entries have one. */
  async list(userId: string) {
    const { rows } = await this.db.pool.query<{ entryId: string; position: number | null }>(
      listEntriesWithPosition,
      [userId],
    );
    return rows;
  }
}
