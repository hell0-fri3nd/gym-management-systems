import { expect } from '@playwright/test';

import { createTestPerson } from '../../e2e/support/people';
import { read, send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { test } from './fixtures';
import { accountSchema, type CreatedAccount, eventPageSchema } from './schemas';
import { expectRuleBroken } from './session';

const REFUSED_CHANGES: readonly (readonly [field: string, data: Record<string, unknown>])[] = [
  ['name', { name: null }],
  ['contact_number', { contact_number: '0917' }],
  ['email', { email: 'not-an-email' }],
  ['roles', { roles: ['member'] }],
  ['is_active', { is_active: null }],
  ['account_number', { account_number: 'GYM-00000' }],
];

const readAccount = ({ id }: CreatedAccount) => read('admin', 'GET', `/users/${id}`, accountSchema);

const update = ({ id }: CreatedAccount, data: unknown) => send('admin', 'PATCH', `/users/${id}`, { data });

const save = ({ id }: CreatedAccount, data: unknown) =>
  read('admin', 'PATCH', `/users/${id}`, accountSchema, { data });

test('an edit changes only what was sent', async ({ createAccount }) => {
  const account = await createAccount();
  const before = await readAccount(account);
  const { name, email, contactNumber } = createTestPerson('Edited');
  const data = { name, email, contact_number: contactNumber };

  expect(await save(account, data)).toEqual({ ...before, ...data });
  expect(await save(account, { email: null })).toEqual({ ...before, ...data, email: null });
  expect(await readAccount(account)).toEqual({ ...before, ...data, email: null });
});

test('roles are replaced, and a specialty goes with the coach role', async ({ createAccount }) => {
  const account = await createAccount();
  const before = await readAccount(account);
  const coach = { ...before, roles: ['coach', 'staff'], specialty: 'Boxing' };

  expect(await save(account, { roles: ['staff', 'coach'], specialty: 'Boxing' })).toEqual(coach);
  expect(await readAccount(account)).toEqual(coach);
  expect(await save(account, { roles: ['staff'] })).toEqual(before);
  expect(await readAccount(account)).toEqual(before);
});

test('an account is turned off and on again', async ({ createAccount }) => {
  const account = await createAccount();

  expect((await save(account, { is_active: false })).is_active).toBe(false);
  expect((await readAccount(account)).is_active).toBe(false);
  expect((await save(account, { is_active: true })).is_active).toBe(true);
  expect((await readAccount(account)).is_active).toBe(true);
});

test('changes that break a rule are refused and save nothing', async ({ createAccount }) => {
  const account = await createAccount();
  const other = await createAccount();
  const before = await readAccount(account);

  expectError(await update(account, { contact_number: other.contact_number }), 409, 'contact_number_taken');
  expectError(await update(account, { email: other.email }), 409, 'email_taken');
  expectRuleBroken(await update(account, { specialty: 'Boxing' }), 'not_a_coach', 'specialty');
  expectRuleBroken(await update(account, { roles: [] }), 'role_required', 'roles');

  for (const [field, data] of REFUSED_CHANGES) expectInvalid(await update(account, data), field);

  expect(await readAccount(account)).toEqual(before);
});

test('resetting a PIN leaves the account without one, and is recorded', async ({ createAccount }) => {
  const account = await createAccount();
  const before = await readAccount(account);
  const after = await read('admin', 'POST', `/users/${account.id}/reset-pin`, accountSchema);
  const { items } = await read('admin', 'GET', '/audit-events?action=pin.reset&size=100', eventPageSchema);

  expect(after).toEqual({ ...before, has_pin: false });
  expect(items.filter(({ target_label: label }) => label === account.name)).toHaveLength(1);
});

test('an account that does not exist is not found', async () => {
  const path = `/users/${MISSING_ID}`;

  expectError(await send('admin', 'GET', path), 404, 'user_not_found');
  expectError(await send('admin', 'PATCH', path, { data: { name: 'Nobody' } }), 404, 'user_not_found');
  expectError(await send('admin', 'POST', `${path}/reset-pin`), 404, 'user_not_found');
});

test('an id that is not a UUID is refused', async () => {
  expectInvalid(await send('admin', 'GET', '/users/not-an-id'), 'user_id');
  expectInvalid(await send('admin', 'PATCH', '/users/not-an-id', { data: {} }), 'user_id');
  expectInvalid(await send('admin', 'POST', '/users/not-an-id/reset-pin'), 'user_id');
});
