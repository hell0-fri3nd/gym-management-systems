import { expect, test } from '@playwright/test';

import { getEmail } from '../../e2e/support/roles';
import { createPackage, hideTestPackages } from '../billing/packages';
import { read, send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { getRegistration, readMember, readSignedIn, type RegisteredMember, registerMember } from './registration';
import { memberSchema } from './schemas';

let member: RegisteredMember;

test.beforeAll(async () => {
  const monthly = await createPackage();
  member = await registerMember(getRegistration(monthly.id));
});

test.afterAll(hideTestPackages);

test('shows a member to staff and admins', async () => {
  const seenByStaff = await readMember(member.id, 'staff');

  expect(seenByStaff.id).toBe(member.id);
  expect(seenByStaff.account_number).toBe(member.account_number);
  expect((await readMember(member.id, 'admin')).id).toBe(member.id);
});

test('shows a member their own record', async () => {
  const { id, name } = await readSignedIn('member');

  expect(await readMember(id, 'member')).toMatchObject({ id, name });
});

test('hides the record of another member from members and coaches', async () => {
  expectError(await send('member', 'GET', `/members/${member.id}`), 404, 'member_not_found');
  expectError(await send('coach', 'GET', `/members/${member.id}`), 404, 'member_not_found');
});

test('does not find an unknown id or an account that is not a member', async () => {
  const staff = await readSignedIn('staff');

  expectError(await send('admin', 'GET', `/members/${MISSING_ID}`), 404, 'member_not_found');
  expectError(await send('admin', 'GET', `/members/${staff.id}`), 404, 'member_not_found');
  expectInvalid(await send('admin', 'GET', '/members/GYM-00001'), 'member_id');
});

test('changes every detail that staff send', async () => {
  const { name, email, contact_number } = getRegistration(MISSING_ID);
  const changes = {
    name: `${name} Edited`,
    contact_number,
    birth_date: '1990-02-28',
    emergency_contact_name: 'Another Contact',
    emergency_contact_number: '09170000002',
  };
  const data = { ...changes, email: email.toUpperCase() };
  const saved = await read('staff', 'PATCH', `/members/${member.id}`, memberSchema, { data });

  expect(saved).toMatchObject({ ...changes, email, id: member.id, account_number: member.account_number });
  expect(await readMember(member.id)).toEqual(saved);
});

test('keeps the details that are not sent', async () => {
  const before = await readMember(member.id);
  const data = { emergency_contact_name: 'Only This Changed' };
  const saved = await read('admin', 'PATCH', `/members/${member.id}`, memberSchema, { data });

  expect(saved).toEqual({ ...before, ...data });
  expect(await readMember(member.id)).toEqual(saved);
});

test('refuses an email or a contact number that another account has', async () => {
  const before = await readMember(member.id);
  const sample = await readMember((await readSignedIn('member')).id);
  const sameEmail = await send('staff', 'PATCH', `/members/${member.id}`, { data: { email: getEmail('coach') } });
  const sameNumber = await send('staff', 'PATCH', `/members/${member.id}`, {
    data: { contact_number: sample.contact_number },
  });

  expectError(sameEmail, 409, 'email_taken');
  expectError(sameNumber, 409, 'contact_number_taken');
  expect(await readMember(member.id)).toEqual(before);
});

[
  { field: 'name', value: null },
  { field: 'email', value: null },
  { field: 'contact_number', value: '123' },
  { field: 'birth_date', value: '2999-01-01' },
  { field: 'account_number', value: 'GYM-00001' },
  { field: 'is_active', value: false },
].forEach(({ field, value }) => {
  test(`refuses to set ${field} of a member to ${JSON.stringify(value)}`, async () => {
    const answer = await send('staff', 'PATCH', `/members/${member.id}`, { data: { [field]: value } });

    expectInvalid(answer, field);
  });
});

test('refuses to change a member who does not exist', async () => {
  const answer = await send('staff', 'PATCH', `/members/${MISSING_ID}`, { data: { name: 'Nobody' } });

  expectError(answer, 404, 'member_not_found');
});
