import type { CookieOptions } from 'express';
import { SESSION_ABSOLUTE_TIMEOUT_MS } from '@gokari/shared';
import { env } from '../config/env';

export const SESSION_COOKIE = 'gokari.sid';

/** Attributs du cookie de session : HttpOnly, Secure en production, SameSite configurable (3.6.2). */
export function cookieOptions(): CookieOptions {
  const e = env();
  return {
    httpOnly: true,
    secure: e.COOKIE_SECURE,
    sameSite: e.COOKIE_SAMESITE,
    path: '/',
    maxAge: SESSION_ABSOLUTE_TIMEOUT_MS,
  };
}
