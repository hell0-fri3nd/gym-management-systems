import 'server-only';

import { z } from 'zod';

import { apiFetch } from '@/data/api-client';
import {
  type AccessToken,
  accessTokenSchema,
  type CurrentUser,
  currentUserSchema,
  type PasswordLinkRequest,
  type PasswordSetting,
  type TokenPair,
  tokenPairSchema,
} from '@/types/auth';

const REFRESH_TIMEOUT_MS = 5_000;
const SIGN_OUT_TIMEOUT_MS = 5_000;

type SignInCredentials = {
  identifier: string;
  password: string;
};

export const authData = {
  signIn: ({ identifier, password }: SignInCredentials): Promise<TokenPair> =>
    apiFetch('/auth/sign-in', {
      method: 'POST',
      body: { identifier, password },
      schema: tokenPairSchema,
      isPublic: true,
    }),

  refresh: (refreshToken: string): Promise<AccessToken> =>
    apiFetch('/auth/refresh', {
      method: 'POST',
      body: { refresh_token: refreshToken },
      schema: accessTokenSchema,
      isPublic: true,
      timeoutMs: REFRESH_TIMEOUT_MS,
    }),

  refreshWithPin: (refreshToken: string, pin: string): Promise<AccessToken> =>
    apiFetch('/auth/refresh/pin', {
      method: 'POST',
      body: { refresh_token: refreshToken, pin },
      schema: accessTokenSchema,
      isPublic: true,
    }),

  signOut: (refreshToken: string): Promise<undefined> =>
    apiFetch('/auth/sign-out', {
      method: 'POST',
      body: { refresh_token: refreshToken },
      schema: z.undefined(),
      isPublic: true,
      timeoutMs: SIGN_OUT_TIMEOUT_MS,
    }),

  requestPasswordLink: ({ identifier }: PasswordLinkRequest): Promise<undefined> =>
    apiFetch('/auth/password-links', {
      method: 'POST',
      body: { identifier },
      schema: z.undefined(),
      isPublic: true,
    }),

  setPassword: ({ token, password }: PasswordSetting): Promise<undefined> =>
    apiFetch('/auth/password', {
      method: 'POST',
      body: { token, password },
      schema: z.undefined(),
      isPublic: true,
    }),

  me: (): Promise<CurrentUser> => apiFetch('/auth/me', { schema: currentUserSchema }),
};
