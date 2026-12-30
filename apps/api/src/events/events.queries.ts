/** $1 event id */
export const findEvent = `
  SELECT id, name, starts_at AS "startsAt", timezone,
         ARRAY(SELECT section FROM sections WHERE event_id = events.id ORDER BY section) AS sections
  FROM events WHERE id = $1`;

/** $1 event id, $2 user id. Shows 'releasing' as held, and the user's own holds as mine. */
export const listSeatsForUser = `
  SELECT s.seat_id AS "seatId", s.section, s.row, s.number,
         CASE WHEN s.status = 'held' AND h.user_id = $2 THEN 'mine'
              WHEN s.status = 'releasing' THEN 'held'
              ELSE s.status END AS status
  FROM seats s LEFT JOIN holds h ON h.id = s.hold_id
  WHERE s.event_id = $1
  ORDER BY s.section, s.row, s.number`;
