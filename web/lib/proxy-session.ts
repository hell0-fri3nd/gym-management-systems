import 'server-only';

import type { NextRequest, NextResponse } from 'next/server';

import { authData } from '@/data/auth';
import { ApiError } from '@/lib/errors';
import { ACCESS_COOKIE, createSessionCookie, hasTimeLeft, REFRESH_COOKIE } from '@/lib/session-cookies';
import type { AccessToken } from '@/types/auth';

export type SessionCheck =
  | { status: 'unchecked' }
  | { status: 'active' }
  | { status: 'renewed'; access: AccessToken }
  | { status: 'pin_required' }
  | { status: 'ended' }
  | { status: 'unavailable' };

const RENEW_BEFORE_SECONDS = 30;

const pendingRenewals = new Map<string, Promise<SessionCheck>>();

const renew = async (refreshToken: string): Promise<SessionCheck> => {
  try {
    return { status: 'renewed', access: await authData.refresh(refreshToken) };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status !== 401) return { status: 'unavailable' };

    return error.code === 'pin_required' ? { status: 'pin_required' } : { status: 'ended' };
  }
};

const renewOnce = (refreshToken: string) => {
  const pending = pendingRenewals.get(refreshToken);

  if (pending) return pending;

  const renewal = renew(refreshToken).finally(() => pendingRenewals.delete(refreshToken));
  pendingRenewals.set(refreshToken, renewal);

  return renewal;
};

export const hasSessionCookie = (request: NextRequest): boolean =>
  request.cookies.has(ACCESS_COOKIE) || request.cookies.has(REFRESH_COOKIE);

export const hasFreshAccess = (request: NextRequest): boolean =>
  hasTimeLeft(request.cookies.get(ACCESS_COOKIE)?.value, RENEW_BEFORE_SECONDS);

export const checkSession = async (request: NextRequest): Promise<SessionCheck> => {
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  if (!refreshToken) return { status: 'ended' };
  if (hasFreshAccess(request)) return { status: 'active' };

  return renewOnce(refreshToken);
};

export const applyToRequest = (request: NextRequest, session: SessionCheck): void => {
  if (session.status === 'renewed') {
    request.cookies.set(ACCESS_COOKIE, session.access.access_token);
    return;
  }

  const isUnusable =
    session.status === 'unavailable' && !hasTimeLeft(request.cookies.get(ACCESS_COOKIE)?.value, 0);

  if (session.status === 'pin_required' || session.status === 'ended' || isUnusable) {
    request.cookies.delete(ACCESS_COOKIE);
  }
  if (session.status === 'ended') request.cookies.delete(REFRESH_COOKIE);
};

export const applyToResponse = (response: NextResponse, session: SessionCheck, requestHeaders: Headers): void => {
  if (session.status === 'renewed') {
    const { access_token: token, access_token_expires_at: expiresAt } = session.access;
    response.cookies.set(createSessionCookie(ACCESS_COOKIE, token, expiresAt, requestHeaders));
  }

  if (session.status === 'ended') {
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
  }
};
