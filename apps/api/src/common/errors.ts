import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import type { Response } from 'express';

const STATUS = {
  INVALID_REQUEST: 400,
  NOT_FOUND: 404,
  EVENT_NOT_FOUND: 404,
  HOLD_NOT_FOUND: 404,
  ENTRY_NOT_FOUND: 404,
  SEAT_UNAVAILABLE: 409,
  ACTIVE_HOLD_EXISTS: 409,
  HOLD_EXPIRED: 409,
  HOLD_NOT_ACTIVE: 409,
  ALREADY_ON_WAITLIST: 409,
  ENTRY_NOT_ACTIVE: 409,
  IDEMPOTENCY_KEY_REUSED: 422,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

export type ErrorCode = keyof typeof STATUS;

export class ApiError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details: Record<string, unknown> = {},
    readonly headers: Record<string, string> = {},
  ) {
    super(message);
    this.status = STATUS[code];
  }

  get body() {
    return { error: { code: this.code, message: this.message, ...this.details } };
  }
}

@Catch()
export class ErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const error = toApiError(exception);
    host.switchToHttp().getResponse<Response>().status(error.status).set(error.headers).json(error.body);
  }
}

function toApiError(exception: unknown): ApiError {
  if (exception instanceof ApiError) return exception;
  // Raised by Nest itself: unknown routes and unreadable JSON.
  if (exception instanceof HttpException && exception.getStatus() < 500) {
    return new ApiError(exception.getStatus() === 404 ? 'NOT_FOUND' : 'INVALID_REQUEST', exception.message);
  }
  console.error(exception);
  return new ApiError('INTERNAL_ERROR', 'Something went wrong');
}
