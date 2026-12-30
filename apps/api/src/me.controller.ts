import { Controller, Get } from '@nestjs/common';
import { Db } from './common/db.js';
import { UserId } from './common/user-id.js';
import { WaitlistService } from './waitlist/waitlist.service.js';
import { findActiveHoldAndServerTime, listBookings } from './me.queries.js';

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
      this.db.pool.query(findActiveHoldAndServerTime, [userId]),
      this.db.pool.query(listBookings, [userId]),
      this.waitlist.list(userId),
    ]);
    const { serverTime, ...hold } = holds.rows[0];
    return { activeHold: hold.holdId ? hold : null, bookings: bookings.rows, waitlist, serverTime };
  }
}
