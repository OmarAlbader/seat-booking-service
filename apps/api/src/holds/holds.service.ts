import { Injectable } from '@nestjs/common';
import type { Tx } from '../common/db.js';
import { ApiError } from '../common/errors.js';
import { isUuid } from '../common/uuid.js';
import { giveSeats, lockSeatsOf, releaseHold } from './hold-seats.js';

@Injectable()
export class HoldsService {
  /**
   * R1 and R3: lock the seats, check all of them, then hold all of them.
   * Everyone locks in seat_id order, so two overlapping requests cannot
   * each hold a lock the other needs.
   */
  async create(tx: Tx, eventId: string, userId: string, seatIds: string[]) {
    const { rows: found } = await tx.query(
      `SELECT EXISTS (SELECT 1 FROM holds WHERE event_id = $1 AND user_id = $2 AND status = 'active') AS "hasHold"
       FROM events WHERE id = $1`,
      [eventId, userId],
    );
    if (!found[0]) throw new ApiError('EVENT_NOT_FOUND', 'This event does not exist');
    if (found[0].hasHold) throw activeHoldExists();

    const { rows: seats } = await tx.query<{ seatId: string; status: string }>(
      `SELECT seat_id AS "seatId", status FROM seats
       WHERE event_id = $1 AND seat_id = ANY($2)
       ORDER BY seat_id FOR UPDATE`,
      [eventId, seatIds],
    );
    if (seats.length < seatIds.length) {
      const known = new Set(seats.map((seat) => seat.seatId));
      const unknown = seatIds.filter((id) => !known.has(id));
      throw new ApiError('INVALID_REQUEST', `Unknown seats: ${unknown.join(', ')}`);
    }
    const unavailable = seats.filter((seat) => seat.status !== 'free').map((seat) => seat.seatId);
    if (unavailable.length > 0) {
      throw new ApiError('SEAT_UNAVAILABLE', `Not free: ${unavailable.join(', ')}`, { unavailable });
    }

    const hold = await giveSeats(tx, { eventId, userId, seatIds, fromWaitlist: false });
    if (!hold) throw activeHoldExists();
    return { holdId: hold.holdId, seatIds, status: 'active', expiresAt: hold.expiresAt };
  }

  /** R5: confirm and expiry lock the same hold row, so only one of them can win. */
  async confirm(tx: Tx, holdId: string, userId: string) {
    const hold = await this.lockOwnHold(tx, holdId, userId);
    if (hold.status === 'expired' || (hold.status === 'active' && hold.overdue)) {
      throw new ApiError('HOLD_EXPIRED', 'This hold has expired');
    }
    if (hold.status !== 'active') throw new ApiError('HOLD_NOT_ACTIVE', `This hold is already ${hold.status}`);

    const seatIds = await lockSeatsOf(tx, holdId);
    await tx.query(`UPDATE holds SET status = 'confirmed' WHERE id = $1`, [holdId]);
    await tx.query(`UPDATE seats SET status = 'booked' WHERE hold_id = $1`, [holdId]);
    const { rows } = await tx.query<{ id: string }>(
      `INSERT INTO bookings (hold_id, event_id, user_id) SELECT id, event_id, user_id FROM holds WHERE id = $1 RETURNING id`,
      [holdId],
    );
    return { bookingId: rows[0]!.id, seatIds };
  }

  async cancel(tx: Tx, holdId: string, userId: string): Promise<void> {
    const hold = await this.lockOwnHold(tx, holdId, userId);
    if (hold.status !== 'active' || hold.overdue) {
      throw new ApiError('HOLD_NOT_ACTIVE', `This hold is already ${hold.overdue ? 'expired' : hold.status}`);
    }
    await releaseHold(tx, holdId, 'cancelled');
  }

  private async lockOwnHold(tx: Tx, holdId: string, userId: string) {
    const notFound = new ApiError('HOLD_NOT_FOUND', 'This hold does not exist');
    if (!isUuid(holdId)) throw notFound;
    const { rows } = await tx.query<{ status: string }>(
      'SELECT status FROM holds WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [holdId, userId],
    );
    if (!rows[0]) throw notFound;
    // Read the clock in a second query. We may have waited for the lock, and
    // the hold may have passed its expiry time during that wait.
    const { rows: clock } = await tx.query<{ overdue: boolean }>(
      'SELECT expires_at <= clock_timestamp() AS overdue FROM holds WHERE id = $1',
      [holdId],
    );
    return { status: rows[0].status, overdue: rows[0].status === 'active' && clock[0]!.overdue };
  }
}

const activeHoldExists = () =>
  new ApiError('ACTIVE_HOLD_EXISTS', 'You already have an active hold for this event');
