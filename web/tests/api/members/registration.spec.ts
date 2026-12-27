import { expect, test } from '@playwright/test';

import { getGymToday } from '../../../lib/clock';
import { addDays } from '../billing/dates';
import { createPackage, hideTestPackages, type Package } from '../billing/packages';
import { listMemberships, listPayments } from '../billing/sales';
import { send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { getRegistration, readMember, registerMember, searchMembers } from './registration';
import { registeredSchema } from './schemas';

let monthly: Package;

test.beforeAll(async () => {
  monthly = await createPackage({ length: 30, price: '25.50' });
});

test.afterAll(hideTestPackages);

test('registers a member with their membership and payment', async () => {
  const details = getRegistration(monthly.id);
  const answer = await send('staff', 'POST', '/members', { data: details });
  expect(answer.status, answer.text).toBe(201);

  const registered = registeredSchema.parse(answer.body);
  const endsOn = addDays(getGymToday(), 29);
  expect(answer.headers.location).toBe(`/api/v1/members/${registered.id}`);
  expect(registered).toMatchObject({ name: details.name, membership_ends_on: endsOn, amount: 25.5 });

  const member = await readMember(registered.id);
  expect(member).toMatchObject({
    account_number: registered.account_number,
    name: details.name,
    email: details.email,
    contact_number: details.contact_number,
    birth_date: details.birth_date,
    emergency_contact_name: details.emergency_contact_name,
    emergency_contact_number: details.emergency_contact_number,
    is_active: true,
    membership: {
      id: registered.membership_id,
      package_id: monthly.id,
      package_name: monthly.name,
      starts_on: getGymToday(),
      ends_on: endsOn,
      status: 'active',
    },
  });

  const payments = await listPayments(registered.id);
  expect(payments.total).toBe(1);
  expect(payments.items[0]).toMatchObject({
    id: registered.payment_id,
    person_name: details.name,
    amount: 25.5,
    method: 'cash',
    cancelled_at: null,
  });
});

test('starts the membership on a later day when one is chosen', async () => {
  const startsOn = addDays(getGymToday(), 10);
  const member = await registerMember({ ...getRegistration(monthly.id), starts_on: startsOn });
  const endsOn = addDays(startsOn, 29);
  expect(member.membership_ends_on).toBe(endsOn);

  const { items } = await listMemberships(member.id);
  expect(items).toHaveLength(1);
  expect(items[0]).toMatchObject({ id: member.membership_id, starts_on: startsOn, ends_on: endsOn });
});

test('refuses an email or a contact number that another member has', async () => {
  const member = await registerMember(getRegistration(monthly.id));
  const sameEmail = { ...getRegistration(monthly.id), email: member.email.toUpperCase() };
  const sameNumber = { ...getRegistration(monthly.id), contact_number: member.contact_number };

  expectError(await send('staff', 'POST', '/members', { data: sameEmail }), 409, 'email_taken');
  expectError(await send('staff', 'POST', '/members', { data: sameNumber }), 409, 'contact_number_taken');
  expect((await searchMembers(sameEmail.name)).total).toBe(0);
  expect((await searchMembers(sameNumber.name)).total).toBe(0);
});

test('refuses a package that is not a membership and saves nobody', async () => {
  const dayPass = await createPackage({ kind: 'day_pass', length: 1 });
  const details = getRegistration(dayPass.id);
  const answer = await send('staff', 'POST', '/members', { data: details });

  expectInvalid(answer, 'package_id');
  expectError(answer, 422, 'not_a_membership');
  expect((await searchMembers(details.name)).total).toBe(0);
});

test('refuses a hidden package and saves nobody', async () => {
  const hidden = await createPackage({ is_on_sale: false });
  const details = getRegistration(hidden.id);

  expectError(await send('staff', 'POST', '/members', { data: details }), 409, 'package_not_on_sale');
  expect((await searchMembers(details.name)).total).toBe(0);
});

test('refuses a package that does not exist', async () => {
  const answer = await send('staff', 'POST', '/members', { data: getRegistration(MISSING_ID) });

  expectError(answer, 404, 'package_not_found');
});

test('refuses a start date that has passed', async () => {
  const data = { ...getRegistration(monthly.id), starts_on: addDays(getGymToday(), -1) };
  const answer = await send('staff', 'POST', '/members', { data });

  expectInvalid(answer, 'starts_on');
  expectError(answer, 422, 'start_date_passed');
});

[
  { field: 'name', value: '   ' },
  { field: 'email', value: 'not-an-email' },
  { field: 'contact_number', value: '0917123' },
  { field: 'emergency_contact_number', value: '+639171234567' },
  { field: 'birth_date', value: '1995-13-40' },
  { field: 'has_consented', value: false },
  { field: 'package_id', value: 'monthly' },
  { field: 'payment_method', value: 'card' },
  { field: 'account_number', value: 'GYM-00001' },
].forEach(({ field, value }) => {
  test(`refuses a registration with ${field} set to ${JSON.stringify(value)}`, async () => {
    const data = { ...getRegistration(MISSING_ID), [field]: value };

    expectInvalid(await send('staff', 'POST', '/members', { data }), field);
  });
});

test('refuses a birth date that is not in the past', async () => {
  const data = { ...getRegistration(MISSING_ID), birth_date: getGymToday() };

  expectInvalid(await send('staff', 'POST', '/members', { data }), 'birth_date');
});

test('names every detail that is missing', async () => {
  const answer = await send('staff', 'POST', '/members', { data: {} });

  ['name', 'contact_number', 'email', 'birth_date', 'has_consented', 'package_id', 'payment_method'].forEach((field) =>
    expectInvalid(answer, field),
  );
});
