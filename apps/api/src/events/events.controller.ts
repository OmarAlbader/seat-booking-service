import { Controller, Get, Param } from '@nestjs/common';
import { UserId } from '../common/user-id.js';
import { EventsService } from './events.service.js';

@Controller('events/:eventId')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Get()
  getEvent(@UserId() _userId: string, @Param('eventId') eventId: string) {
    return this.events.getEvent(eventId);
  }

  @Get('seats')
  getSeats(@UserId() userId: string, @Param('eventId') eventId: string) {
    return this.events.getSeats(eventId, userId);
  }
}
