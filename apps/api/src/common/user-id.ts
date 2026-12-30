import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { ApiError } from './errors.js';

const MAX_LENGTH = 50;

/** The user named in the X-User-Id header. There is no login, so it is trusted as is. */
export const UserId = createParamDecorator((_data: unknown, context: ExecutionContext): string => {
  const userId = decode(context.switchToHttp().getRequest<Request>().header('X-User-Id') ?? '').trim();
  if (!userId || [...userId].length > MAX_LENGTH || userId.includes('\0')) {
    throw new ApiError('INVALID_REQUEST', `X-User-Id must have 1 to ${MAX_LENGTH} characters`);
  }
  return userId;
});

/** Browsers cannot send an Arabic name in a header, so the page percent-encodes it. */
function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value; // An ordinary id that happens to contain a % sign.
  }
}
