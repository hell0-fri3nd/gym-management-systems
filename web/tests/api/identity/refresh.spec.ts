import { expect, test } from '@playwright/test';

import { expectStatus, read, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { accessTokenSchema, eventPageSchema, signedInSchema } from './schemas';
import { createBearer, expectSessionAlive, readClaims, readProfile, refresh, startSession } from './session';

const signOut = (data: unknown) => send('nobody', 'POST', '/auth/sign-out', { data });

test('an account without a PIN renews its access token silently', async () => {
  const { id, has_pin: hasPin } = await readProfile('member');
  test.skip(hasPin, 'The sample member has a PIN, so it cannot renew without it.');

  const session = await startSession('member');
  const answer = await refresh(session.refresh_token);

  expectStatus(answer, 200);
  expect(answer.headers['cache-control']).toBe('no-store');

  const { access_token: accessToken } = accessTokenSchema.parse(answer.body);
  const headers = createBearer(accessToken);

  expect(readClaims(accessToken).sid).toBe(readClaims(session.refresh_token).sid);
  expect((await read('nobody', 'GET', '/auth/me', signedInSchema, { headers })).id).toBe(id);
});

test('only a valid refresh token renews access', async () => {
  const { access_token: accessToken } = await startSession('member');

  expectError(await refresh('not-a-token'), 401, 'invalid_refresh_token');
  expectError(await refresh(accessToken), 401, 'invalid_refresh_token');
  expectInvalid(await send('nobody', 'POST', '/auth/refresh', { data: {} }), 'refresh_token');
});

test('a sign-out is recorded, and does not end the refresh token', async () => {
  const { id } = await readProfile('member');
  const { refresh_token: refreshToken } = await startSession('member');
  const path = `/audit-events?action=auth.sign_out&actor_id=${id}&size=1`;
  const { total } = await read('admin', 'GET', path, eventPageSchema);
  const answer = await signOut({ refresh_token: refreshToken });

  expectStatus(answer, 204);
  expect(answer.text).toBe('');
  expect((await read('admin', 'GET', path, eventPageSchema)).total).toBe(total + 1);
  await expectSessionAlive('member', refreshToken);
});

test('a sign-out answers the same for a token that is not valid', async () => {
  expectStatus(await signOut({ refresh_token: 'not-a-token' }), 204);
  expectInvalid(await signOut({}), 'refresh_token');
});
