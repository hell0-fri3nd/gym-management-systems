import { expect, test } from '@playwright/test';

import { getAccount, getRootEnv } from '../../e2e/support/env';
import type { TestRole } from '../../e2e/support/roles';
import { expectStatus, read, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { accessTokenSchema, signedInSchema } from './schemas';
import { createBearer, expectRuleBroken, readClaims, readProfile, refresh, startSession } from './session';

const { E2E_PIN: PIN } = getRootEnv();
const WRONG_PIN = PIN === '000000' ? '111111' : '000000';
const FIVE_WRONG_TRIES = ['invalid_pin', 'invalid_pin', 'invalid_pin', 'invalid_pin', 'pin_locked'];

const changePin = (role: TestRole, data: unknown) => send(role, 'PATCH', '/users/me/pin', { data });

const refreshWithPin = (refreshToken: string, pin: string) =>
  send('nobody', 'POST', '/auth/refresh/pin', { data: { refresh_token: refreshToken, pin } });

test.beforeAll(async () => {
  expectStatus(await changePin('staff', { new_pin: PIN, password: getAccount('staff').password }), 204);
});

test('a PIN saved with the password renews access, and only with the PIN', async () => {
  const { password } = getAccount('staff');
  expectStatus(await changePin('staff', { new_pin: PIN, password }), 204);

  const { id, has_pin: hasPin } = await readProfile('staff');
  const { refresh_token: refreshToken } = await startSession('staff');
  expect(hasPin).toBe(true);
  expectError(await refresh(refreshToken), 401, 'pin_required');

  const answer = await refreshWithPin(refreshToken, PIN);
  expectStatus(answer, 200);
  expect(answer.headers['cache-control']).toBe('no-store');

  const { access_token: accessToken } = accessTokenSchema.parse(answer.body);
  const headers = createBearer(accessToken);

  expect(readClaims(accessToken).sid).toBe(readClaims(refreshToken).sid);
  expect((await read('nobody', 'GET', '/auth/me', signedInSchema, { headers })).id).toBe(id);
});

test('changing a PIN without the password is refused', async () => {
  expectRuleBroken(await changePin('staff', { new_pin: PIN }), 'password_required', 'password');
});

test('changing a PIN with a wrong password is refused', async () => {
  const { has_pin: hadPin } = await readProfile('member');
  const answer = await changePin('member', { new_pin: PIN, password: crypto.randomUUID() });

  expectRuleBroken(answer, 'wrong_password', 'password');
  expect((await readProfile('member')).has_pin).toBe(hadPin);
});

['12345', '1234567', '12345a'].forEach((pin) => {
  test(`"${pin}" is not a PIN`, async () => {
    expectInvalid(await changePin('staff', { new_pin: pin }), 'new_pin');
    expectInvalid(await refreshWithPin('not-a-token', pin), 'pin');
  });
});

test('a PIN alone never gives access', async () => {
  expectError(await refreshWithPin('not-a-token', PIN), 401, 'invalid_refresh_token');
  expectInvalid(await send('nobody', 'POST', '/auth/refresh/pin', { data: { pin: PIN } }), 'refresh_token');
});

test('5 wrong PINs lock it until the person signs in with their password', async () => {
  try {
    await expect(async () => {
      const { refresh_token: refreshToken } = await startSession('staff');

      for (const code of FIVE_WRONG_TRIES) {
        expectError(await refreshWithPin(refreshToken, WRONG_PIN), 401, code);
      }

      expectError(await refreshWithPin(refreshToken, PIN), 401, 'pin_locked');
      await startSession('staff');
      expectStatus(await refreshWithPin(refreshToken, PIN), 200);
    }).toPass({ timeout: 20_000 });
  } finally {
    await startSession('staff');
  }
});
