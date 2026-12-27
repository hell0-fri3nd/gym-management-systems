import 'server-only';

import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { forbidden, redirect } from 'next/navigation';

import { authData } from '@/data/auth';
import { hasAnyRole, type ProtectedRoute, ROUTE_ROLES } from '@/lib/access';
import { ApiUnavailableError, UnauthorizedError } from '@/lib/errors';
import { SIGN_IN_TARGET_HEADER } from '@/lib/proxy-headers';
import { ACCESS_COOKIE, createSessionCookie, REFRESH_COOKIE } from '@/lib/session-cookies';
import { createSignInHref, SIGN_IN_PATH } from '@/lib/sign-in-paths';
import type { AccessToken, CurrentUser, TokenPair } from '@/types/auth';

export const readRefreshToken = async (): Promise<string | undefined> => (await cookies()).get(REFRESH_COOKIE)?.value;

export const renewAccess = async (tokens: AccessToken): Promise<void> => {
  const [cookieStore, requestHeaders] = await Promise.all([cookies(), headers()]);

  cookieStore.set(
    createSessionCookie(ACCESS_COOKIE, tokens.access_token, tokens.access_token_expires_at, requestHeaders),
  );
};

export const startSession = async (tokens: TokenPair): Promise<void> => {
  const [cookieStore, requestHeaders] = await Promise.all([cookies(), headers()]);

  cookieStore.set(
    createSessionCookie(REFRESH_COOKIE, tokens.refresh_token, tokens.refresh_token_expires_at, requestHeaders),
  );
  await renewAccess(tokens);
};

export const endSession = async (): Promise<void> => {
  const cookieStore = await cookies();

  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
};

const getSignInTarget = async () => {
  const [cookieStore, requestHeaders] = await Promise.all([cookies(), headers()]);
  const target = requestHeaders.get(SIGN_IN_TARGET_HEADER);

  if (target) return target;
  if (cookieStore.has(REFRESH_COOKIE) && !cookieStore.has(ACCESS_COOKIE)) throw new ApiUnavailableError();

  return createSignInHref(SIGN_IN_PATH, { reason: 'session_ended' });
};

const fetchCurrentUser = async () => {
  try {
    return await authData.me();
  } catch (error) {
    if (error instanceof UnauthorizedError) return null;
    throw error;
  }
};

export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const user = await fetchCurrentUser();

  if (!user) redirect(await getSignInTarget());

  return user;
});

export const requireRole = async (route: ProtectedRoute): Promise<CurrentUser> => {
  const user = await getCurrentUser();

  if (!hasAnyRole(user.roles, ROUTE_ROLES[route])) forbidden();

  return user;
};
