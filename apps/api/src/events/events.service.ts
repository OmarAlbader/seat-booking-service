import { Injectable } from '@nestjs/common';
import { Db } from '../common/db.js';
import { ApiError } from '../common/errors.js';

@Injectable()
export class EventsService {
  constructor(private readonly db: Db) {}

  async getEvent(eventId: string) {
    const { rows } = await this.db.pool.query(
      `SELECT id, name, starts_at AS "startsAt", timezone,
              ARRAY(SELECT section FROM sections WHERE event_id = events.id ORDER BY section) AS sections
       FROM events WHERE id = $1`,
      [eventId],
    );
    if (!rows[0]) throw new ApiError('EVENT_NOT_FOUND', 'This event does not exist');
    return rows[0];
  }

  /** Users see 'releasing' seats as held, because they are reserved for the waitlist. */
  async getSeats(eventId: string, userId: string) {
    const { rows } = await this.db.pool.query(
      `SELECT s.seat_id AS "seatId", s.section, s.row, s.number,
              CASE WHEN s.status = 'held' AND h.user_id = $2 THEN 'mine'
                   WHEN s.status = 'releasing' THEN 'held'
                   ELSE s.status END AS status
       FROM seats s LEFT JOIN holds h ON h.id = s.hold_id
       WHERE s.event_id = $1
       ORDER BY s.section, s.row, s.number`,
      [eventId, userId],
    );
    if (rows.length === 0) throw new ApiError('EVENT_NOT_FOUND', 'This event does not exist');
    return rows;
  }
}
