import { expect, test } from '@playwright/test';

import { createTestPerson } from '../../e2e/support/people';
import { TEST_ROLES } from '../../e2e/support/roles';
import { read, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { profileSchema } from './schemas';
import { readProfile } from './session';

const REFUSED_CHANGES: readonly (readonly [field: string, data: Record<string, unknown>])[] = [
  ['name', { name: '   ' }],
  ['name', { name: null }],
  ['name', { name: 'a'.repeat(201) }],
  ['contact_number', { contact_number: '0917' }],
  ['contact_number', { contact_number: null }],
  ['email', { email: 'not-an-email' }],
  ['roles', { roles: ['admin'] }],
  ['specialty', { specialty: 'Not mine to change' }],
  ['is_active', { is_active: false }],
];

const updateProfile = (data: unknown) => send('coach', 'PATCH', '/users/me', { data });

TEST_ROLES.forEach((role) => {
  test(`the ${role} reads their own profile`, async () => {
    const profile = await readProfile(role);

    expect(profile.roles).toContain(role);
    expect(profile.account_number !== null).toBe(profile.roles.includes('member'));
  });
});

test('a change saves only the field that was sent', async () => {
  const saved = await readProfile('coach');
  const { contactNumber } = createTestPerson('Coach');
  const expected = { ...saved, contact_number: contactNumber };

  try {
    const data = { contact_number: contactNumber };

    expect(await read('coach', 'PATCH', '/users/me', profileSchema, { data })).toEqual(expected);
    expect(await readProfile('coach')).toEqual(expected);
  } finally {
    await updateProfile({ contact_number: saved.contact_number });
  }

  expect(await readProfile('coach')).toEqual(saved);
});

test('a contact number and an email of another account are refused', async () => {
  const saved = await readProfile('coach');
  const { contact_number: contactNumber } = await readProfile('staff');
  const { email } = await readProfile('member');

  expect(email).not.toBeNull();
  expectError(await updateProfile({ contact_number: contactNumber }), 409, 'contact_number_taken');
  expectError(await updateProfile({ email }), 409, 'email_taken');
  expect(await readProfile('coach')).toEqual(saved);
});

test('invalid values and fields that are not theirs to change are refused', async () => {
  const saved = await readProfile('coach');

  for (const [field, data] of REFUSED_CHANGES) expectInvalid(await updateProfile(data), field);

  expect(await readProfile('coach')).toEqual(saved);
});
