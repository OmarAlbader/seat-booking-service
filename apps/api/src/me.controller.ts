import { Controller, Get } from '@nestjs/common';
import { Db } from './common/db.js';
import { UserId } from './common/user-id.js';
import { WaitlistService } from './waitlist/waitlist.service.js';

@Controller('me')
export class MeController {
  constructor(
    private readonly db: Db,
    private readonly waitlist: WaitlistService,
  ) {}

  @Get()
  async me(@UserId() userId: string) {
    const [holds, bookings, waitlist] = await Promise.all([
      // Always one row, so the server's time is known even without a hold.
      this.db.pool.query(
        `SELECT clock.now AS "serverTime", h.id AS "holdId", h.expires_at AS "expiresAt",
                h.from_waitlist AS "fromWaitlist",
                ARRAY(SELECT seat_id FROM hold_seats WHERE hold_id = h.id ORDER BY seat_id) AS "seatIds"
         FROM (SELECT clock_timestamp() AS now) clock
         LEFT JOIN holds h ON h.user_id = $1 AND h.status = 'active' AND h.expires_at > clock.now
         ORDER BY h.created_at DESC LIMIT 1`,
        [userId],
      ),
      this.db.pool.query(
        `SELECT id AS "bookingId", event_id AS "eventId", created_at AS "createdAt",
                ARRAY(SELECT seat_id FROM hold_seats WHERE hold_id = b.hold_id ORDER BY seat_id) AS "seatIds"
         FROM bookings b WHERE user_id = $1 ORDER BY created_at`,
        [userId],
      ),
      this.waitlist.list(userId),
    ]);
    const { serverTime, ...hold } = holds.rows[0];
    return { activeHold: hold.holdId ? hold : null, bookings: bookings.rows, waitlist, serverTime };
  }
}
