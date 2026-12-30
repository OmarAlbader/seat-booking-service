import { Body, Controller, Delete, HttpCode, Param, Post } from '@nestjs/common';
import { Db } from '../common/db.js';
import { ApiError } from '../common/errors.js';
import { UserId } from '../common/user-id.js';
import { HoldsService } from './holds.service.js';

const MAX_SEATS = 6;

@Controller()
export class HoldsController {
  constructor(
    private readonly db: Db,
    private readonly holds: HoldsService,
  ) {}

  @Post('events/:eventId/holds')
  create(@UserId() userId: string, @Param('eventId') eventId: string, @Body() body: unknown) {
    const seatIds = parseSeatIds(body);
    return this.db.transaction((tx) => this.holds.create(tx, eventId, userId, seatIds));
  }

  @Post('holds/:holdId/confirm')
  @HttpCode(200)
  confirm(@UserId() userId: string, @Param('holdId') holdId: string) {
    return this.db.transaction((tx) => this.holds.confirm(tx, holdId, userId));
  }

  @Delete('holds/:holdId')
  @HttpCode(204)
  cancel(@UserId() userId: string, @Param('holdId') holdId: string) {
    return this.db.transaction((tx) => this.holds.cancel(tx, holdId, userId));
  }
}

function parseSeatIds(body: unknown): string[] {
  const seatIds = (body as { seatIds?: unknown } | null | undefined)?.seatIds;
  if (!Array.isArray(seatIds) || !seatIds.every((id): id is string => typeof id === 'string')) {
    throw new ApiError('INVALID_REQUEST', 'seatIds must be a list of seat ids');
  }
  if (seatIds.length < 1 || seatIds.length > MAX_SEATS) {
    throw new ApiError('INVALID_REQUEST', `Choose 1 to ${MAX_SEATS} seats`);
  }
  if (new Set(seatIds).size !== seatIds.length) {
    throw new ApiError('INVALID_REQUEST', 'Each seat can be listed only once');
  }
  return seatIds;
}
