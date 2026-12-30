import type { Tx } from '../common/db.js';
import {
  closeHold,
  createHold,
  lockSeatsOfHold,
  markSeatsHeld,
  releaseSeats,
  saveHoldSeats,
} from './holds.queries.js';

export interface NewHold {
  holdId: string;
  expiresAt: Date;
}

/**
 * Gives seats to a user for 10 minutes. The caller must already have locked the
 * seats and checked that they are available.
 * Returns null if the user already has an active hold (R2). The unique index
 * decides this, so it is also correct for simultaneous requests.
 */
export async function giveSeats(
  tx: Tx,
  hold: { eventId: string; userId: string; seatIds: string[]; fromWaitlist: boolean },
): Promise<NewHold | null> {
  const { rows } = await tx.query<NewHold>(createHold, [hold.eventId, hold.userId, hold.fromWaitlist]);
  const created = rows[0];
  if (!created) return null;

  await tx.query(saveHoldSeats, [
    created.holdId,
    hold.seatIds,
  ]);
  await tx.query(markSeatsHeld, [created.holdId, hold.eventId, hold.seatIds]);
  return created;
}

/** Locks the seats of a hold in seat_id order, the same order that create uses. */
export async function lockSeatsOf(tx: Tx, holdId: string): Promise<string[]> {
  const { rows } = await tx.query<{ seatId: string }>(lockSeatsOfHold, [holdId]);
  return rows.map((row) => row.seatId);
}

/**
 * Takes the seats back from a hold. The caller must already have locked the
 * hold and checked that it is active.
 * If anyone is waiting for the section, the seats are reserved for the waitlist
 * and a worker decides who gets them. Otherwise they are free at once.
 */
export async function releaseHold(tx: Tx, holdId: string, status: 'cancelled' | 'expired'): Promise<void> {
  await lockSeatsOf(tx, holdId);
  await tx.query(closeHold, [holdId, status]);
  await tx.query(releaseSeats, [holdId]);
}
