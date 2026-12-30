/** $1 event id, $2 user id. No row means the event does not exist. */
export const findEventAndActiveHold = `
  SELECT EXISTS (SELECT 1 FROM holds WHERE event_id = $1 AND user_id = $2 AND status = 'active') AS "hasHold"
  FROM events WHERE id = $1`;

/** $1 event id, $2 seat ids. Everyone locks in seat_id order, which prevents deadlocks. */
export const lockSeatsInOrder = `
  SELECT seat_id AS "seatId", status FROM seats
  WHERE event_id = $1 AND seat_id = ANY($2)
  ORDER BY seat_id FOR UPDATE`;

/** $1 hold id */
export const markHoldConfirmed = `UPDATE holds SET status = 'confirmed' WHERE id = $1`;

/** $1 hold id */
export const markSeatsBooked = `UPDATE seats SET status = 'booked' WHERE hold_id = $1`;

/** $1 hold id */
export const createBooking = `
  INSERT INTO bookings (hold_id, event_id, user_id)
  SELECT id, event_id, user_id FROM holds WHERE id = $1
  RETURNING id`;

/** $1 hold id, $2 user id. Confirm, cancel and expiry all lock this row first. */
export const lockOwnHold = `SELECT status FROM holds WHERE id = $1 AND user_id = $2 FOR UPDATE`;

/** $1 hold id. Run it after locking the hold: clock_timestamp() is the real current time. */
export const checkHoldIsOverdue = `SELECT expires_at <= clock_timestamp() AS overdue FROM holds WHERE id = $1`;

/** $1 event id, $2 user id, $3 from waitlist. No row means the user already has an active hold. */
export const createHold = `
  INSERT INTO holds (event_id, user_id, from_waitlist, created_at, expires_at)
  SELECT $1, $2, $3, t, t + interval '10 minutes' FROM clock_timestamp() t
  ON CONFLICT (event_id, user_id) WHERE status = 'active' DO NOTHING
  RETURNING id AS "holdId", expires_at AS "expiresAt"`;

/** $1 hold id, $2 seat ids */
export const saveHoldSeats = `INSERT INTO hold_seats (hold_id, seat_id) SELECT $1, unnest($2::text[])`;

/** $1 hold id, $2 event id, $3 seat ids */
export const markSeatsHeld = `UPDATE seats SET status = 'held', hold_id = $1 WHERE event_id = $2 AND seat_id = ANY($3)`;

/** $1 hold id. The same lock order as lockSeatsInOrder. */
export const lockSeatsOfHold = `SELECT seat_id AS "seatId" FROM seats WHERE hold_id = $1 ORDER BY seat_id FOR UPDATE`;

/** $1 hold id, $2 'cancelled' or 'expired' */
export const closeHold = `UPDATE holds SET status = $2 WHERE id = $1`;

/** $1 hold id. Seats are reserved ('releasing') if anyone is waiting for the section, otherwise free. */
export const releaseSeats = `
  UPDATE seats s SET hold_id = NULL, status = CASE
    WHEN EXISTS (SELECT 1 FROM waitlist_entries w
                 WHERE w.event_id = s.event_id AND w.section = s.section AND w.status = 'waiting')
    THEN 'releasing' ELSE 'free' END
  WHERE s.hold_id = $1`;

/** SKIP LOCKED: each worker takes a different hold. */
export const takeOverdueHold = `
  SELECT id FROM holds WHERE status = 'active' AND expires_at <= now()
  ORDER BY expires_at LIMIT 1 FOR UPDATE SKIP LOCKED`;
