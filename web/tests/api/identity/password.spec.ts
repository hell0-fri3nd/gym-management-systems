import { expect } from '@playwright/test';

import { getAccount } from '../../e2e/support/env';
import { createTestPerson } from '../../e2e/support/people';
import { expectStatus, read, send } from '../support/client';
import { expectInvalid } from '../support/contract';

import { test } from './fixtures';
import { accountSchema } from './schemas';
import { expectRuleBroken, startSession } from './session';

const DAY_SECONDS = 24 * 60 * 60;

const askForLink = (data: unknown) => send('nobody', 'POST', '/auth/password-links', { data });
const setPassword = (data: unknown) => send('nobody', 'POST', '/auth/password', { data });
const changePassword = (data: unknown) => send('coach', 'PATCH', '/users/me/password', { data });

test('asking for a link answers the same whether or not the account exists', async ({ createAccount }) => {
  const { email } = await createAccount();

  for (const identifier of [email, createTestPerson('Nobody').email]) {
    const answer = await askForLink({ identifier });

    expectStatus(answer, 204);
    expect(answer.text).toBe('');
  }
});

test('asking for a link needs an email or contact number', async () => {
  expectInvalid(await askForLink({}), 'identifier');
  expectInvalid(await askForLink({ identifier: '' }), 'identifier');
});

test('a link we did not sign sets no password', async ({ createAccount }) => {
  const { id } = await createAccount();
  const token = `${id}.${Math.floor(Date.now() / 1000) + DAY_SECONDS}.${'0'.repeat(64)}`;

  expectRuleBroken(await setPassword({ token, password: crypto.randomUUID() }), 'invalid_password_link', 'token');
  expect((await read('admin', 'GET', `/users/${id}`, accountSchema)).has_password).toBe(false);
});

test('setting a password needs a token and at least 12 characters', async () => {
  expectInvalid(await setPassword({ password: crypto.randomUUID() }), 'token');
  expectInvalid(await setPassword({ token: 'unused', password: 'elevenchars' }), 'password');
});

test('a wrong current password changes nothing', async () => {
  const { password } = getAccount('coach');
  const answer = await changePassword({ current_password: crypto.randomUUID(), new_password: password });

  expectRuleBroken(answer, 'wrong_password', 'current_password');
  await startSession('coach');
});

test('changing a password needs the current one and at least 12 new characters', async () => {
  expectInvalid(await changePassword({ new_password: crypto.randomUUID() }), 'current_password');
  expectInvalid(
    await changePassword({ current_password: crypto.randomUUID(), new_password: 'elevenchars' }),
    'new_password',
  );
});
