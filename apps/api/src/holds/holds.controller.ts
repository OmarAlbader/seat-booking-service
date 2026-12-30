import { Controller, Delete, HttpCode, Param, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Db } from '../common/db.js';
import { ApiError } from '../common/errors.js';
import { Idempotency } from '../common/idempotency.js';
import { UserId } from '../common/user-id.js';
import { HoldsService } from './holds.service.js';
import { RateLimiter } from './rate-limiter.js';

const MAX_SEATS = 6;

@Controller()
export class HoldsController {
  constructor(
    private readonly db: Db,
    private readonly holds: HoldsService,
    private readonly idempotency: Idempotency,
    private readonly rateLimiter: RateLimiter,
  ) {}

  @Post('events/:eventId/holds')
  async create(
    @UserId() userId: string,
    @Param('eventId') eventId: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    // Repeats are answered first, so they do not count towards the rate limit.
    let reply = await this.idempotency.findReply(request, userId);
    if (!reply) {
      await this.rateLimiter.check(userId);
      const seatIds = parseSeatIds(request.body);
      reply = await this.idempotency.run(request, userId, 201, (tx) =>
        this.holds.create(tx, eventId, userId, seatIds),
      );
    }
    response.status(reply.status).json(reply.body);
  }

  @Post('holds/:holdId/confirm')
  async confirm(
    @UserId() userId: string,
    @Param('holdId') holdId: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const reply = await this.idempotency.run(request, userId, 200, (tx) => this.holds.confirm(tx, holdId, userId));
    response.status(reply.status).json(reply.body);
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
