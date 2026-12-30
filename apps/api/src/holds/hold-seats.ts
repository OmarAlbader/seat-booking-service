import type { Tx } from '../common/db.js';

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
  const { rows } = await tx.query<NewHold>(
    `INSERT INTO holds (event_id, user_id, from_waitlist, created_at, expires_at)
     SELECT $1, $2, $3, t, t + interval '10 minutes' FROM clock_timestamp() t
     ON CONFLICT (event_id, user_id) WHERE status = 'active' DO NOTHING
     RETURNING id AS "holdId", expires_at AS "expiresAt"`,
    [hold.eventId, hold.userId, hold.fromWaitlist],
  );
  const created = rows[0];
  if (!created) return null;

  await tx.query(`INSERT INTO hold_seats (hold_id, seat_id) SELECT $1, unnest($2::text[])`, [
    created.holdId,
    hold.seatIds,
  ]);
  await tx.query(
    `UPDATE seats SET status = 'held', hold_id = $1 WHERE event_id = $2 AND seat_id = ANY($3)`,
    [created.holdId, hold.eventId, hold.seatIds],
  );
  return created;
}

/** Locks the seats of a hold in seat_id order, the same order that create uses. */
export async function lockSeatsOf(tx: Tx, holdId: string): Promise<string[]> {
  const { rows } = await tx.query<{ seatId: string }>(
    `SELECT seat_id AS "seatId" FROM seats WHERE hold_id = $1 ORDER BY seat_id FOR UPDATE`,
    [holdId],
  );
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
  await tx.query('UPDATE holds SET status = $2 WHERE id = $1', [holdId, status]);
  await tx.query(
    `UPDATE seats s SET hold_id = NULL, status = CASE
       WHEN EXISTS (SELECT 1 FROM waitlist_entries w
                    WHERE w.event_id = s.event_id AND w.section = s.section AND w.status = 'waiting')
       THEN 'releasing' ELSE 'free' END
     WHERE s.hold_id = $1`,
    [holdId],
  );
}
