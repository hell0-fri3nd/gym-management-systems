import { getAccount } from '../../e2e/support/env';
import type { TestRole } from '../../e2e/support/roles';
import { type ApiAnswer, expectStatus, read, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { type Claims, claimsSchema, type Profile, profileSchema, type TokenPair, tokenPairSchema } from './schemas';

export const startSession = (role: TestRole, headers: Record<string, string> = {}): Promise<TokenPair> => {
  const { email, password } = getAccount(role);

  return read('nobody', 'POST', '/auth/sign-in', tokenPairSchema, { data: { identifier: email, password }, headers });
};

export const createBearer = (token: string): Record<string, string> => ({ Authorization: `Bearer ${token}` });

export const readClaims = (token: string): Claims =>
  claimsSchema.parse(JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()));

export const readProfile = (role: TestRole): Promise<Profile> => read(role, 'GET', '/users/me', profileSchema);

export const refresh = (refreshToken: string): Promise<ApiAnswer> =>
  send('nobody', 'POST', '/auth/refresh', { data: { refresh_token: refreshToken } });

export const expectSessionAlive = async (role: TestRole, refreshToken: string): Promise<void> => {
  const { has_pin: hasPin } = await readProfile(role);
  const answer = await refresh(refreshToken);

  if (hasPin) return expectError(answer, 401, 'pin_required');

  expectStatus(answer, 200);
};

export const expectRuleBroken = (answer: ApiAnswer, code: string, field: string): void => {
  expectError(answer, 422, code);
  expectInvalid(answer, field);
};
