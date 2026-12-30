/** SKIP LOCKED: only one worker at a time allocates a section. */
export const takeSectionWithReleasedSeats = `
  SELECT event_id AS "eventId", section FROM sections sec
  WHERE EXISTS (SELECT 1 FROM seats s
                WHERE s.event_id = sec.event_id AND s.section = sec.section AND s.status = 'releasing')
  LIMIT 1 FOR UPDATE SKIP LOCKED`;

/** $1 event id, $2 section */
export const lockAvailableSeats = `
  SELECT seat_id AS "seatId", row, number, status FROM seats
  WHERE event_id = $1 AND section = $2 AND status IN ('free', 'releasing')
  ORDER BY seat_id FOR UPDATE`;

/** $1 event id, $2 section, $3 number of available seats. Skips users who have an active hold. */
export const takeFirstFittingEntry = `
  SELECT id, user_id AS "userId", count FROM waitlist_entries w
  WHERE event_id = $1 AND section = $2 AND status = 'waiting' AND count <= $3
    AND NOT EXISTS (SELECT 1 FROM holds h
                    WHERE h.event_id = w.event_id AND h.user_id = w.user_id AND h.status = 'active')
  ORDER BY seq LIMIT 1 FOR UPDATE`;

/** $1 event id, $2 section, $3 seat ids */
export const putSeatsBackOnSale = `
  UPDATE seats SET status = 'free' WHERE event_id = $1 AND section = $2 AND status = 'releasing'
  AND seat_id = ANY($3)`;

/** $1 entry id, $2 hold id */
export const markEntryOffered = `UPDATE waitlist_entries SET status = 'offered', hold_id = $2 WHERE id = $1`;

/** $1 event id. No row means the event does not exist. */
export const findEventSections = `SELECT ARRAY(SELECT section FROM sections WHERE event_id = events.id) AS sections FROM events WHERE id = $1`;

/** $1 event id, $2 section, $3 user id, $4 count. No row means the user is already waiting. */
export const createEntry = `
  INSERT INTO waitlist_entries (event_id, section, user_id, count) VALUES ($1, $2, $3, $4)
  ON CONFLICT (event_id, section, user_id) WHERE status = 'waiting' DO NOTHING
  RETURNING id AS "entryId"`;

/** $1 entry id, $2 user id */
export const cancelWaitingEntry = `UPDATE waitlist_entries SET status = 'cancelled' WHERE id = $1 AND user_id = $2 AND status = 'waiting'`;

/** $1 entry id, $2 user id */
export const findEntryStatus = `SELECT status FROM waitlist_entries WHERE id = $1 AND user_id = $2`;

/** $1 user id */
export const listEntriesWithPosition = `
  SELECT id AS "entryId", event_id AS "eventId", section, count, status,
         CASE WHEN status = 'waiting' THEN
           (SELECT count(*)::int FROM waitlist_entries ahead
            WHERE ahead.event_id = w.event_id AND ahead.section = w.section
              AND ahead.status = 'waiting' AND ahead.seq <= w.seq)
         END AS position
  FROM waitlist_entries w
  WHERE user_id = $1 AND status <> 'cancelled'
  ORDER BY seq`;
