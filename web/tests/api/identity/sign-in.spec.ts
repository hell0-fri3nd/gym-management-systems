import { expect } from '@playwright/test';
import { z } from 'zod';

import { getAccount } from '../../e2e/support/env';
import { createTestPerson } from '../../e2e/support/people';
import { TEST_ROLES } from '../../e2e/support/roles';
import { expectStatus, read, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { test } from './fixtures';
import { signedInSchema, tokenPairSchema } from './schemas';
import { createBearer, readClaims, readProfile, startSession } from './session';

const ACCESS_SECONDS = 15 * 60;
const REFRESH_SECONDS = 7 * 24 * 60 * 60;

const refusalSchema = z.object({ error: z.object({ code: z.string(), message: z.string() }) });

const signIn = (data: unknown) => send('nobody', 'POST', '/auth/sign-in', { data });

test('an email and password give an access token and a refresh token', async () => {
  const { email, password } = getAccount('staff');
  const answer = await signIn({ identifier: email, password });

  expectStatus(answer, 200);
  expect(answer.headers['cache-control']).toBe('no-store');
  expect(answer.headers['set-cookie']).toBeUndefined();

  const pair = tokenPairSchema.parse(answer.body);
  const access = readClaims(pair.access_token);
  const refresh = readClaims(pair.refresh_token);
  const profile = await readProfile('staff');

  expect(access).toMatchObject({ sub: profile.id, sid: refresh.sid, type: 'access' });
  expect(access.roles?.toSorted()).toEqual(profile.roles);
  expect(refresh).toMatchObject({ sub: profile.id, type: 'refresh' });
  expect(refresh.roles).toBeUndefined();
  expect(access.exp - access.iat).toBe(ACCESS_SECONDS);
  expect(refresh.exp - refresh.iat).toBe(REFRESH_SECONDS);
  expect(Date.parse(pair.access_token_expires_at)).toBe(access.exp * 1000);
  expect(Date.parse(pair.refresh_token_expires_at)).toBe(refresh.exp * 1000);
});

test('a contact number signs in the same person', async () => {
  const { id, contact_number: identifier } = await readProfile('staff');
  const { password } = getAccount('staff');
  const pair = await read('nobody', 'POST', '/auth/sign-in', tokenPairSchema, { data: { identifier, password } });

  expect(readClaims(pair.access_token).sub).toBe(id);
});

test('an unknown email and an account that cannot sign in get the same answer', async ({ createAccount }) => {
  const { email } = await createAccount();
  const password = crypto.randomUUID();
  const unknown = await signIn({ identifier: createTestPerson('Nobody').email, password });
  const existing = await signIn({ identifier: email, password });

  expectError(unknown, 401, 'invalid_credentials');
  expectError(existing, 401, 'invalid_credentials');
  expect(refusalSchema.parse(existing.body)).toEqual(refusalSchema.parse(unknown.body));
});

test('sign-in names each invalid field', async () => {
  const { email: identifier } = createTestPerson('Nobody');

  expectInvalid(await signIn({ identifier }), 'password');
  expectInvalid(await signIn({ identifier: '', password: 'unused' }), 'identifier');
  expectInvalid(await signIn({ identifier, password: 'unused', role: 'admin' }), 'role');
});

test('a body that is not JSON is malformed', async () => {
  const answer = await send('nobody', 'POST', '/auth/sign-in', {
    data: Buffer.from('{'),
    headers: { 'Content-Type': 'application/json' },
  });

  expectError(answer, 400, 'malformed_request');
});

TEST_ROLES.forEach((role) => {
  test(`the ${role} reads who is signed in`, async () => {
    const signedIn = await read(role, 'GET', '/auth/me', signedInSchema);
    const { id, name, email, roles } = await readProfile(role);

    expect(signedIn).toEqual({ id, name, email, roles });
    expect(roles).toContain(role);
  });
});

test('only a valid access token proves who is signed in', async () => {
  const { access_token: accessToken, refresh_token: refreshToken } = await startSession('staff');
  const [header, , signature] = accessToken.split('.');
  const [, otherClaims] = refreshToken.split('.');

  for (const token of [refreshToken, `${header}.${otherClaims}.${signature}`, 'not-a-token']) {
    expectError(await send('nobody', 'GET', '/auth/me', { headers: createBearer(token) }), 401, 'invalid_token');
  }
});
