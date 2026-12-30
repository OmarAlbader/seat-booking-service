import { Injectable } from '@nestjs/common';
import { Db } from '../common/db.js';
import { giveSeats } from '../holds/hold-seats.js';
import { type AvailableSeat, chooseSeats } from './choose-seats.js';

@Injectable()
export class WaitlistWorker {
  constructor(private readonly db: Db) {}

  /**
   * R7: takes one section that has released seats and does one step for it:
   * either one offer, or putting the seats back on sale because no entry fits.
   * Returns false when there is nothing to do.
   *
   * The 'releasing' seats are the to-do list, so there is no separate queue
   * that could lose or repeat a job. If a worker crashes, Postgres undoes the
   * whole step and the seats are still 'releasing' for the next worker (R10).
   */
  runOnce(): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      // Only one worker at a time allocates a section, which keeps the queue in order.
      const { rows: sections } = await tx.query<{ eventId: string; section: string }>(
        `SELECT event_id AS "eventId", section FROM sections sec
         WHERE EXISTS (SELECT 1 FROM seats s
                       WHERE s.event_id = sec.event_id AND s.section = sec.section AND s.status = 'releasing')
         LIMIT 1 FOR UPDATE SKIP LOCKED`,
      );
      if (!sections[0]) return false;
      const { eventId, section } = sections[0];

      const { rows: seats } = await tx.query<AvailableSeat>(
        `SELECT seat_id AS "seatId", row, number, status FROM seats
         WHERE event_id = $1 AND section = $2 AND status IN ('free', 'releasing')
         ORDER BY seat_id FOR UPDATE`,
        [eventId, section],
      );
      // Another worker finished this section just before we locked it.
      if (!seats.some((seat) => seat.status === 'releasing')) return true;

      // A user who already has an active hold is skipped but keeps their place (R2).
      const { rows: entries } = await tx.query<{ id: string; userId: string; count: number }>(
        `SELECT id, user_id AS "userId", count FROM waitlist_entries w
         WHERE event_id = $1 AND section = $2 AND status = 'waiting' AND count <= $3
           AND NOT EXISTS (SELECT 1 FROM holds h
                           WHERE h.event_id = w.event_id AND h.user_id = w.user_id AND h.status = 'active')
         ORDER BY seq LIMIT 1 FOR UPDATE`,
        [eventId, section, seats.length],
      );
      const entry = entries[0];
      if (!entry) {
        await tx.query(
          `UPDATE seats SET status = 'free' WHERE event_id = $1 AND section = $2 AND status = 'releasing'
             AND seat_id = ANY($3)`,
          [eventId, section, seats.map((seat) => seat.seatId)],
        );
        return true;
      }

      const offer = await giveSeats(tx, {
        eventId,
        userId: entry.userId,
        seatIds: chooseSeats(seats, entry.count),
        fromWaitlist: true,
      });
      // null: the user took another hold a moment ago. The next step will skip them.
      if (offer) {
        await tx.query(`UPDATE waitlist_entries SET status = 'offered', hold_id = $2 WHERE id = $1`, [
          entry.id,
          offer.holdId,
        ]);
      }
      return true;
    });
  }
}
