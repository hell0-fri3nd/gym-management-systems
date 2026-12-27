import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { getGymToday } from '../../../lib/clock';
import { createTestPerson } from '../../e2e/support/people';
import { getRegistration, readSignedIn, type RegisteredMember, registerMember } from '../members/registration';
import { expectStatus, read, send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { addDays } from './dates';
import { createPackage, hideTestPackages, type Package } from './packages';
import { listMemberships, listPacks, listPayments, recordPayment } from './sales';
import { saleSchema } from './schemas';

const visitSchema = z.object({ id: z.uuid(), person: z.object({ id: z.uuid(), type: z.literal('guest') }) });

let dayPass: Package;
let monthly: Package;
let coaching: Package;
let member: RegisteredMember;
let guest: { id: string; name: string; visitId: string };

const registerGuest = async () => {
  const { name, email } = createTestPerson('Guest');
  const visit = await read('staff', 'POST', '/visits', visitSchema, {
    status: 201,
    data: { guest: { name, email, has_consented: true } },
  });

  return { id: visit.person.id, name, visitId: visit.id };
};

test.beforeAll(async () => {
  dayPass = await createPackage({ kind: 'day_pass', length: 1, price: '10.25' });
  monthly = await createPackage({ length: 30 });
  coaching = await createPackage({ kind: 'coaching', length: 10 });
  member = await registerMember(getRegistration(monthly.id));
  guest = await registerGuest();
});

test.afterAll(async () => {
  if (guest) await send('staff', 'POST', `/visits/${guest.visitId}/undo`);
  await hideTestPackages();
});

test('records a day pass for a member, with who received it', async () => {
  const data = { package_id: dayPass.id, method: 'gcash', member_user_id: member.id };
  const answer = await send('staff', 'POST', '/payments', { data });
  expectStatus(answer, 201);

  const sale = saleSchema.parse(answer.body);
  expect(answer.headers.location).toBe(`/api/v1/payments/${sale.payment_id}`);
  expect(sale).toMatchObject({ amount: 10.25, membership_id: null, ends_on: null, coaching_pack_id: null });

  const staff = await readSignedIn('staff');
  const { items } = await listPayments(member.id);
  expect(items.find(({ id }) => id === sale.payment_id)).toMatchObject({
    member_user_id: member.id,
    guest_id: null,
    person_name: member.name,
    package_id: dayPass.id,
    item_name: dayPass.name,
    amount: 10.25,
    method: 'gcash',
    received_by_user_id: staff.id,
    received_by_name: staff.name,
    cancelled_at: null,
    cancelled_by_name: null,
    cancel_reason: null,
  });
});

test('records a day pass for a guest', async () => {
  const sale = await recordPayment('staff', { package_id: dayPass.id, method: 'cash', guest_id: guest.id });
  const { items, total } = await listPayments(guest.id);

  expect(total).toBe(1);
  expect(items[0]).toMatchObject({
    id: sale.payment_id,
    guest_id: guest.id,
    member_user_id: null,
    person_name: guest.name,
    item_name: `${dayPass.name}, walk-in`,
  });
});

test('gives a member the membership or the coaching pack they pay for', async () => {
  const coach = await readSignedIn('coach');
  const buyer = { method: 'cash', member_user_id: member.id };
  const membership = await recordPayment('admin', { ...buyer, package_id: monthly.id });
  const pack = await recordPayment('admin', { ...buyer, package_id: coaching.id, coach_user_id: coach.id });

  expect(membership.ends_on).toBe(addDays(getGymToday(), 59));
  expect(membership.coaching_pack_id).toBeNull();
  expect((await listMemberships(member.id)).items[0].id).toBe(membership.membership_id);
  expect(pack).toMatchObject({ membership_id: null, ends_on: null });
  expect((await listPacks(member.id)).items.map(({ id }) => id)).toEqual([pack.coaching_pack_id]);
});

test('sells a guest nothing but a day pass', async () => {
  const data = { package_id: monthly.id, method: 'cash', guest_id: guest.id };
  const answer = await send('staff', 'POST', '/payments', { data });

  expectInvalid(answer, 'package_id');
  expectError(answer, 422, 'guest_day_pass_only');
});

test('asks for the coach of a coaching pack', async () => {
  const data = { package_id: coaching.id, method: 'cash', member_user_id: member.id };
  const answer = await send('staff', 'POST', '/payments', { data });

  expectInvalid(answer, 'coach_user_id');
  expectError(answer, 422, 'coach_required');
});

test('refuses a payment without a person, or for two', async () => {
  const data = { package_id: dayPass.id, method: 'cash' };
  const both = { ...data, member_user_id: member.id, guest_id: guest.id };

  expectError(await send('staff', 'POST', '/payments', { data }), 422, 'invalid_request');
  expectError(await send('staff', 'POST', '/payments', { data: both }), 422, 'invalid_request');
});

test('refuses a hidden package', async () => {
  const hidden = await createPackage({ kind: 'day_pass', length: 1, is_on_sale: false });
  const data = { package_id: hidden.id, method: 'cash', member_user_id: member.id };

  expectError(await send('staff', 'POST', '/payments', { data }), 409, 'package_not_on_sale');
});

test('refuses a person or a package that does not exist', async () => {
  const staff = await readSignedIn('staff');
  const sell = (data: Record<string, string>) => send('staff', 'POST', '/payments', { data });
  const pass = { package_id: dayPass.id, method: 'cash' };
  const unknownPackage = { package_id: MISSING_ID, method: 'cash', member_user_id: member.id };

  expectError(await sell({ ...pass, member_user_id: MISSING_ID }), 404, 'member_not_found');
  expectError(await sell({ ...pass, member_user_id: staff.id }), 404, 'member_not_found');
  expectError(await sell({ ...pass, guest_id: MISSING_ID }), 404, 'guest_not_found');
  expectError(await sell(unknownPackage), 404, 'package_not_found');
});

[
  { field: 'method', value: 'card' },
  { field: 'package_id', value: 'day-pass' },
  { field: 'amount', value: '1.00' },
].forEach(({ field, value }) => {
  test(`refuses a payment with ${field} set to ${value}`, async () => {
    const data = { package_id: MISSING_ID, method: 'cash', member_user_id: MISSING_ID, [field]: value };

    expectInvalid(await send('staff', 'POST', '/payments', { data }), field);
  });
});
