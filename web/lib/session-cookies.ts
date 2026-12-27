import 'server-only';

import { z } from 'zod';

import { getEnv } from '@/lib/env';

export const ACCESS_COOKIE = 'access_token';
export const REFRESH_COOKIE = 'refresh_token';

type SessionCookieName = typeof ACCESS_COOKIE | typeof REFRESH_COOKIE;

type SessionCookie = {
  name: SessionCookieName;
  value: string;
  expires: Date;
  httpOnly: true;
  secure: boolean;
  sameSite: 'lax';
  path: '/';
};

const claimsSchema = z.object({ exp: z.number() });

export const isSecureRequest = (requestHeaders: Headers): boolean =>
  getEnv().NODE_ENV !== 'development' || (requestHeaders.get('x-forwarded-proto') ?? '').startsWith('https');

export const createSessionCookie = (
  name: SessionCookieName,
  value: string,
  expiresAt: string,
  requestHeaders: Headers,
): SessionCookie => ({
  name,
  value,
  expires: new Date(expiresAt),
  httpOnly: true,
  secure: isSecureRequest(requestHeaders),
  sameSite: 'lax',
  path: '/',
});

const readExpiry = (token: string): number => {
  try {
    const payload = Buffer.from(token.split('.').at(1) ?? '', 'base64url').toString('utf8');
    const claims = claimsSchema.safeParse(JSON.parse(payload));

    return claims.success ? claims.data.exp * 1000 : 0;
  } catch {
    return 0;
  }
};

export const hasTimeLeft = (token: string | undefined, seconds: number): boolean =>
  token !== undefined && readExpiry(token) - Date.now() > seconds * 1000;
