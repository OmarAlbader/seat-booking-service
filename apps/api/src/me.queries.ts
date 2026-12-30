/** $1 user id. Always one row, so the time is known even without a hold. */
export const findActiveHoldAndServerTime = `
  SELECT clock.now AS "serverTime", h.id AS "holdId", h.expires_at AS "expiresAt",
         h.from_waitlist AS "fromWaitlist",
         ARRAY(SELECT seat_id FROM hold_seats WHERE hold_id = h.id ORDER BY seat_id) AS "seatIds"
  FROM (SELECT clock_timestamp() AS now) clock
  LEFT JOIN holds h ON h.user_id = $1 AND h.status = 'active' AND h.expires_at > clock.now
  ORDER BY h.created_at DESC LIMIT 1`;

/** $1 user id */
export const listBookings = `
  SELECT id AS "bookingId", event_id AS "eventId", created_at AS "createdAt",
         ARRAY(SELECT seat_id FROM hold_seats WHERE hold_id = b.hold_id ORDER BY seat_id) AS "seatIds"
  FROM bookings b WHERE user_id = $1 ORDER BY created_at`;
