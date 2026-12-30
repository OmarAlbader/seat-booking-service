import { Injectable } from '@nestjs/common';
import { Db } from '../common/db.js';
import { ApiError } from '../common/errors.js';
import { findEvent, listSeatsForUser } from './events.queries.js';

@Injectable()
export class EventsService {
  constructor(private readonly db: Db) {}

  async getEvent(eventId: string) {
    const { rows } = await this.db.pool.query(findEvent, [eventId]);
    if (!rows[0]) throw new ApiError('EVENT_NOT_FOUND', 'This event does not exist');
    return rows[0];
  }

  /** Users see 'releasing' seats as held, because they are reserved for the waitlist. */
  async getSeats(eventId: string, userId: string) {
    const { rows } = await this.db.pool.query(listSeatsForUser, [eventId, userId]);
    if (rows.length === 0) throw new ApiError('EVENT_NOT_FOUND', 'This event does not exist');
    return rows;
  }
}
