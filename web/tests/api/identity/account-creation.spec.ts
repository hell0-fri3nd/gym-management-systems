import { expect } from '@playwright/test';

import { createTestPerson } from '../../e2e/support/people';
import { expectStatus, read, send } from '../support/client';
import { createPageSchema, expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { test } from './fixtures';
import { accountSchema, createdAccountSchema } from './schemas';
import { expectRuleBroken } from './session';

const accountPageSchema = createPageSchema(accountSchema);

const REFUSED_VALUES: readonly (readonly [field: string, data: Record<string, unknown>])[] = [
  ['name', { name: '   ' }],
  ['contact_number', { contact_number: '0917' }],
  ['contact_number', { contact_number: '0917 000 000' }],
  ['email', { email: 'not-an-email' }],
  ['roles', { roles: [] }],
  ['roles', { roles: ['member'] }],
  ['id', { id: MISSING_ID }],
  ['password', { password: 'an Admin never sets one' }],
];

const createData = () => {
  const { name, email, contactNumber } = createTestPerson('Account');

  return { name, email, contact_number: contactNumber, roles: ['staff'] };
};

const create = (data: unknown) => send('admin', 'POST', '/users', { data });

const countAccounts = async (search: string) =>
  (await read('admin', 'GET', `/users?search=${encodeURIComponent(search)}`, accountPageSchema)).total;

test('a new account has its details, no password and no PIN', async () => {
  const data = { ...createData(), roles: ['staff', 'coach'], specialty: 'Boxing' };
  const answer = await create({ ...data, email: data.email.toUpperCase() });
  expectStatus(answer, 201);

  const created = createdAccountSchema.parse(answer.body);
  const path = `/users/${created.id}`;

  try {
    const account = await read('admin', 'GET', path, accountSchema);

    expect(answer.headers.location).toBe(`/api/v1${path}`);
    expect(account).toEqual({
      ...data,
      id: created.id,
      roles: ['coach', 'staff'],
      account_number: null,
      is_active: true,
      has_password: false,
      has_pin: false,
      last_seen_at: null,
      created_at: created.created_at,
    });
    expect(created).toEqual({ ...account, is_password_link_sent: created.is_password_link_sent });
  } finally {
    await send('admin', 'PATCH', path, { data: { is_active: false } });
  }
});

test('an email is optional', async ({ createAccount }) => {
  expect((await createAccount({ email: null })).email).toBeNull();
});

test('a contact number and an email of another account are refused', async ({ createAccount }) => {
  const existing = await createAccount();
  const data = createData();

  expectError(await create({ ...data, contact_number: existing.contact_number }), 409, 'contact_number_taken');
  expectError(await create({ ...data, email: existing.email }), 409, 'email_taken');
  expect(await countAccounts(data.name)).toBe(0);
});

test('only a coach has a specialty', async () => {
  const data = createData();

  expectRuleBroken(await create({ ...data, specialty: 'Boxing' }), 'not_a_coach', 'specialty');
  expect(await countAccounts(data.name)).toBe(0);
});

test('invalid values and server-owned fields are refused, and nothing is saved', async () => {
  const data = createData();

  for (const [field, change] of REFUSED_VALUES) expectInvalid(await create({ ...data, ...change }), field);

  expectInvalid(await create({}), 'contact_number');
  expect(await countAccounts(data.contact_number)).toBe(0);
});
