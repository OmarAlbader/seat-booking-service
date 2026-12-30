import { Body, Controller, Delete, HttpCode, Param, Post } from '@nestjs/common';
import { UserId } from '../common/user-id.js';
import { WaitlistService } from './waitlist.service.js';

@Controller()
export class WaitlistController {
  constructor(private readonly waitlist: WaitlistService) {}

  @Post('events/:eventId/waitlist')
  join(@UserId() userId: string, @Param('eventId') eventId: string, @Body() body: unknown) {
    return this.waitlist.join(eventId, userId, body);
  }

  @Delete('waitlist/:entryId')
  @HttpCode(204)
  leave(@UserId() userId: string, @Param('entryId') entryId: string) {
    return this.waitlist.leave(entryId, userId);
  }
}
