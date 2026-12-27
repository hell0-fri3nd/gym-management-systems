import { expect, test } from '@playwright/test';

import { getGymToday } from '../../../lib/clock';
import { getRegistration, readMember, type RegisteredMember, registerMember } from '../members/registration';
import { expectStatus, send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { addDays } from './dates';
import { createPackage, hideTestPackages, type Package } from './packages';
import { cancelPayment, listMemberships, listPayments, renewMembership } from './sales';
import { saleSchema } from './schemas';

let monthly: Package;
let short: Package;
let member: RegisteredMember;

const renew = (memberId: string, data: Record<string, string>) =>
  send('staff', 'POST', `/members/${memberId}/memberships`, { data: { method: 'cash', ...data } });

test.beforeAll(async () => {
  monthly = await createPackage({ length: 30 });
  short = await createPackage({ length: 10, price: '12.75' });
  member = await registerMember(getRegistration(monthly.id));
});

test.afterAll(hideTestPackages);

test('refuses a renewal that overlaps the membership or starts in the past', async () => {
  const today = getGymToday();
  const overlap = await renew(member.id, { package_id: monthly.id, starts_on: addDays(today, 29) });
  const past = await renew(member.id, { package_id: monthly.id, starts_on: addDays(today, -1) });

  expectError(overlap, 409, 'membership_overlap');
  expectInvalid(past, 'starts_on');
  expectError(past, 422, 'start_date_passed');
  expect((await listMemberships(member.id)).total).toBe(1);
});

test('starts a renewal the day after the membership ends', async () => {
  const today = getGymToday();
  const answer = await renew(member.id, { package_id: short.id });
  expectStatus(answer, 201);

  const sale = saleSchema.parse(answer.body);
  expect(answer.headers.location).toBe(`/api/v1/members/${member.id}/memberships`);
  expect(sale).toMatchObject({ amount: 12.75, ends_on: addDays(today, 39), coaching_pack_id: null });

  const { items } = await listMemberships(member.id);
  expect(items).toHaveLength(2);
  expect(items[0]).toMatchObject({
    id: sale.membership_id,
    package_id: short.id,
    package_name: short.name,
    payment_id: sale.payment_id,
    starts_on: addDays(today, 30),
    ends_on: addDays(today, 39),
    cancelled_at: null,
  });
  expect(items[1]).toMatchObject({ id: member.membership_id, starts_on: today, ends_on: addDays(today, 29) });
  expect((await listPayments(member.id)).items[0]).toMatchObject({
    id: sale.payment_id,
    amount: 12.75,
    item_name: `${short.name}, renewal`,
  });
  expect((await readMember(member.id)).membership?.id).toBe(member.membership_id);
});

test('cancelling a renewal gives back the old end date', async () => {
  const person = await registerMember(getRegistration(monthly.id));
  const first = await renewMembership(person.id, short.id);
  await cancelPayment(first.payment_id);
  const second = await renewMembership(person.id, short.id);

  expect(second.ends_on).toBe(first.ends_on);
  expect((await readMember(person.id)).membership).toMatchObject({
    id: person.membership_id,
    ends_on: addDays(getGymToday(), 29),
  });
});

test('starts today when the only membership was cancelled', async () => {
  const today = getGymToday();
  const person = await registerMember(getRegistration(monthly.id));
  await cancelPayment(person.payment_id);
  const sale = await renewMembership(person.id, short.id);

  expect(sale.ends_on).toBe(addDays(today, 9));
  expect((await readMember(person.id)).membership).toMatchObject({ id: sale.membership_id, starts_on: today });
});

test('moves a renewal to today when the membership before it is cancelled', async () => {
  const today = getGymToday();
  const person = await registerMember(getRegistration(monthly.id));
  const sale = await renewMembership(person.id, short.id);
  await cancelPayment(person.payment_id);

  expect((await readMember(person.id)).membership).toMatchObject({
    id: sale.membership_id,
    starts_on: today,
    ends_on: addDays(today, 9),
  });
});

test('refuses a package of another kind, a hidden one and an unknown one', async () => {
  const dayPass = await createPackage({ kind: 'day_pass', length: 1 });
  const hidden = await createPackage({ is_on_sale: false });
  const wrongKind = await renew(member.id, { package_id: dayPass.id });

  expectInvalid(wrongKind, 'package_id');
  expectError(wrongKind, 422, 'wrong_package_kind');
  expectError(await renew(member.id, { package_id: hidden.id }), 409, 'package_not_on_sale');
  expectError(await renew(member.id, { package_id: MISSING_ID }), 404, 'package_not_found');
});

test('refuses to renew a member who does not exist', async () => {
  expectError(await renew(MISSING_ID, { package_id: monthly.id }), 404, 'member_not_found');
});

[
  { field: 'method', value: 'card' },
  { field: 'package_id', value: 'monthly' },
  { field: 'starts_on', value: 'tomorrow' },
  { field: 'ends_on', value: '2030-01-01' },
].forEach(({ field, value }) => {
  test(`refuses a renewal with ${field} set to ${value}`, async () => {
    expectInvalid(await renew(MISSING_ID, { package_id: MISSING_ID, [field]: value }), field);
  });
});
