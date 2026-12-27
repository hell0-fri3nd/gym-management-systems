import { z } from 'zod';

export const SIGN_IN_PATH = '/sign-in';
export const PIN_PATH = '/sign-in/pin';
export const FORGOT_PASSWORD_PATH = '/forgot-password';
export const HOME_PATH = '/dashboard';
export const SIGN_IN_REASONS = ['session_ended', 'pin_locked', 'password_set'] as const;

export type SignInReason = (typeof SIGN_IN_REASONS)[number];

const BASE_ORIGIN = 'http://app.invalid';
const MAX_PATH_LENGTH = 2000;
const UNSAFE_CHARACTERS = /[\u0000-\u001f\u007f\s\\]/;
const SIGN_IN_PATTERN = /^\/sign-in(\/|$)/i;

const decodePath = (pathname: string) => {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return null;
  }
};

const isSafePath = (path: string) =>
  !path.includes('//') && !path.includes('%') && !UNSAFE_CHARACTERS.test(path) && !SIGN_IN_PATTERN.test(path);

const toAppPath = (value: string) => {
  if (!value.startsWith('/') || UNSAFE_CHARACTERS.test(value) || !URL.canParse(value, BASE_ORIGIN)) return null;

  const { origin, pathname, search } = new URL(value, BASE_ORIGIN);
  const decodedPath = decodePath(pathname);

  if (origin !== BASE_ORIGIN || decodedPath === null || !isSafePath(decodedPath)) return null;

  return `${pathname}${search}`;
};

export const returnPathSchema = z
  .string()
  .max(MAX_PATH_LENGTH)
  .transform((value, context) => {
    const path = toAppPath(value);

    if (path === null) {
      context.addIssue('Not a page of this app.');
      return z.NEVER;
    }

    return path;
  });

export const signInParamsSchema = z.object({
  next: returnPathSchema.catch(HOME_PATH),
  reason: z.enum(SIGN_IN_REASONS).optional().catch(undefined),
});

type SignInHrefParams = {
  next?: string | null;
  reason?: SignInReason;
};

export const createSignInHref = (
  path: typeof SIGN_IN_PATH | typeof PIN_PATH,
  { next, reason }: SignInHrefParams = {},
): string => {
  const returnPath = returnPathSchema.catch(HOME_PATH).parse(next);
  const params = new URLSearchParams();

  if (returnPath !== '/' && returnPath !== HOME_PATH) params.set('next', returnPath);
  if (reason) params.set('reason', reason);

  return params.size > 0 ? `${path}?${params}` : path;
};
