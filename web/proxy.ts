import { type NextRequest, NextResponse } from 'next/server';

import { createContentSecurityPolicy, createNonce } from '@/lib/content-security-policy';
import { DISPLAY_COOKIE, QR_PATH } from '@/lib/display-token';
import { CSP_HEADER, NONCE_HEADER, SIGN_IN_TARGET_HEADER } from '@/lib/proxy-headers';
import {
  applyToRequest,
  applyToResponse,
  checkSession,
  hasFreshAccess,
  hasSessionCookie,
  type SessionCheck,
} from '@/lib/proxy-session';
import { hasTimeLeft, REFRESH_COOKIE } from '@/lib/session-cookies';
import { createSignInHref, PIN_PATH, SIGN_IN_PATH, signInParamsSchema } from '@/lib/sign-in-paths';

type Decision = {
  session: SessionCheck;
  redirectTo?: string;
  signInTarget?: string;
};

const PUBLIC_PATHS = new Set(['/attend', '/attend/events', '/qr/code', '/forgot-password', '/set-password']);
const LEAVE_ALONE: Decision = { session: { status: 'unchecked' } };

const isPageView = ({ method }: NextRequest) => method === 'GET' || method === 'HEAD';

const isStartedQrScreen = ({ cookies, nextUrl }: NextRequest) =>
  nextUrl.pathname === QR_PATH && hasTimeLeft(cookies.get(DISPLAY_COOKIE)?.value, 0);

const readSignInParams = ({ nextUrl }: NextRequest) =>
  signInParamsSchema.parse(Object.fromEntries(nextUrl.searchParams));

const decideSignIn = async (request: NextRequest): Promise<Decision> => {
  const { next, reason } = readSignInParams(request);

  if (reason || !hasSessionCookie(request)) return LEAVE_ALONE;

  const session = await checkSession(request);
  const isSignedIn = session.status === 'active' || session.status === 'renewed';

  return isSignedIn ? { session, redirectTo: next } : { session };
};

const decidePin = (request: NextRequest): Decision => {
  const { next } = readSignInParams(request);

  if (!request.cookies.has(REFRESH_COOKIE)) {
    return { ...LEAVE_ALONE, redirectTo: createSignInHref(SIGN_IN_PATH, { next }) };
  }

  return hasFreshAccess(request) ? { ...LEAVE_ALONE, redirectTo: next } : LEAVE_ALONE;
};

const getSignInTarget = (request: NextRequest, isPinRequired: boolean) => {
  const next = `${request.nextUrl.pathname}${request.nextUrl.search}`;

  if (isPinRequired) return createSignInHref(PIN_PATH, { next });

  return createSignInHref(SIGN_IN_PATH, { next, reason: hasSessionCookie(request) ? 'session_ended' : undefined });
};

const decideProtected = async (request: NextRequest): Promise<Decision> => {
  const session = await checkSession(request);

  if (session.status !== 'pin_required' && session.status !== 'ended') return { session };

  const target = getSignInTarget(request, session.status === 'pin_required');

  return isPageView(request) ? { session, redirectTo: target } : { session, signInTarget: target };
};

const decide = async (request: NextRequest): Promise<Decision> => {
  const { pathname } = request.nextUrl;
  const isSignInPage = pathname === SIGN_IN_PATH || pathname === PIN_PATH;

  if (PUBLIC_PATHS.has(pathname) || isStartedQrScreen(request)) return LEAVE_ALONE;
  if (!isSignInPage) return decideProtected(request);
  if (!isPageView(request)) return LEAVE_ALONE;

  return pathname === PIN_PATH ? decidePin(request) : decideSignIn(request);
};

const forward = (request: NextRequest, { session, signInTarget }: Decision, nonce: string, policy: string) => {
  applyToRequest(request, session);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(NONCE_HEADER, nonce);
  requestHeaders.set(CSP_HEADER, policy);
  requestHeaders.delete(SIGN_IN_TARGET_HEADER);
  if (signInTarget) requestHeaders.set(SIGN_IN_TARGET_HEADER, signInTarget);

  return NextResponse.next({ request: { headers: requestHeaders } });
};

const proxy = async (request: NextRequest): Promise<NextResponse> => {
  const nonce = createNonce();
  const policy = createContentSecurityPolicy(nonce);
  const decision = await decide(request);
  const response = decision.redirectTo
    ? NextResponse.redirect(new URL(decision.redirectTo, request.url))
    : forward(request, decision, nonce, policy);

  applyToResponse(response, decision.session, request.headers);
  response.headers.set(CSP_HEADER, policy);

  return response;
};

export const config = {
  matcher:
    '/((?!_next/|icons/|favicon\\.ico$|icon\\.svg$|apple-icon\\.png$|manifest\\.webmanifest$).*)',
};

export default proxy;
