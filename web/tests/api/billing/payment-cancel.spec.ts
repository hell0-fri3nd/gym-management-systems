import { expect, test } from '@playwright/test';

import { getAccount } from '../../e2e/support/env';
import { canTryWrongPassword, TOO_MANY_TRIES } from '../../e2e/support/wrong-password';
import {
  getRegistration,
  readMember,
  readSignedIn,
  type RegisteredMember,
  registerMember,
} from '../members/registration';
import { send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { createPackage, hideTestPackages, type Package } from './packages';
import {
  CANCEL_REASON,
  cancelPayment,
  listMemberships,
  listPacks,
  listPayments,
  recordPayment,
  sellPack,
} from './sales';

let monthly: Package;
let member: RegisteredMember;

test.beforeAll(async () => {
  monthly = await createPackage();
  member = await registerMember(getRegistration(monthly.id), 'staff');
});

test.afterAll(hideTestPackages);

test('refuses staff who give a wrong password and cancels nothing', async () => {
  test.skip(!(await canTryWrongPassword('staff')), TOO_MANY_TRIES);

  const data = { reason: CANCEL_REASON, password: 'not-the-password-of-anyone' };
  const answer = await send('staff', 'POST', `/payments/${member.payment_id}/cancel`, { data });

  expectInvalid(answer, 'password');
  expectError(answer, 422, 'wrong_password');
  expect((await listPayments(member.id)).items[0].cancelled_at).toBeNull();
});

[
  { field: 'reason', value: undefined },
  { field: 'reason', value: '   ' },
  { field: 'reason', value: 'x'.repeat(501) },
  { field: 'password', value: undefined },
].forEach(({ field, value }) => {
  test(`refuses a cancellation with ${field} set to ${JSON.stringify(value)?.slice(0, 10)}`, async () => {
    const data = { reason: CANCEL_REASON, password: getAccount('admin').password, [field]: value };

    expectInvalid(await send('admin', 'POST', `/payments/${member.payment_id}/cancel`, { data }), field);
  });
});

test('an admin cancels a payment and the membership it paid for', async () => {
  const [admin, staff] = await Promise.all([readSignedIn('admin'), readSignedIn('staff')]);
  const cancelled = await cancelPayment(member.payment_id);

  expect(cancelled).toMatchObject({
    id: member.payment_id,
    amount: 25.5,
    received_by_name: staff.name,
    cancelled_by_name: admin.name,
    cancel_reason: CANCEL_REASON,
  });
  expect(cancelled.cancelled_at).not.toBeNull();

  const payments = await listPayments(member.id);
  expect(payments.items).toEqual([cancelled]);

  const memberships = await listMemberships(member.id);
  expect(memberships.items).toHaveLength(1);
  expect(memberships.items[0]).toMatchObject({ id: member.membership_id, status: null });
  expect(memberships.items[0].cancelled_at).not.toBeNull();
  expect((await readMember(member.id)).membership).toBeNull();
});

test('refuses to cancel a payment twice', async () => {
  const person = await registerMember(getRegistration(monthly.id));
  await cancelPayment(person.payment_id);
  const before = await listPayments(person.id);
  const data = { reason: 'A second reason', password: getAccount('admin').password };
  const answer = await send('admin', 'POST', `/payments/${person.payment_id}/cancel`, { data });

  expectError(answer, 409, 'payment_already_cancelled');
  expect(await listPayments(person.id)).toEqual(before);
});

test('staff cancel a day pass with the password of an admin, and only that payment', async () => {
  const dayPass = await createPackage({ kind: 'day_pass', length: 1 });
  const person = await registerMember(getRegistration(monthly.id));
  const sale = await recordPayment('staff', { package_id: dayPass.id, method: 'cash', member_user_id: person.id });
  const staff = await readSignedIn('staff');
  const cancelled = await cancelPayment(sale.payment_id, 'staff');

  expect(cancelled.cancelled_at).not.toBeNull();
  expect(cancelled.cancelled_by_name).not.toBeNull();
  expect(cancelled.cancelled_by_name).not.toBe(staff.name);
  expect((await readMember(person.id)).membership).toMatchObject({ id: person.membership_id, status: 'active' });
});

test('cancelling a coaching pack leaves no sessions on it', async () => {
  const coaching = await createPackage({ kind: 'coaching', length: 10 });
  const person = await registerMember(getRegistration(monthly.id));
  const coach = await readSignedIn('coach');
  const sale = await sellPack(person.id, coaching.id, coach.id);
  await cancelPayment(sale.payment_id);

  const { items } = await listPacks(person.id);
  expect(items).toHaveLength(1);
  expect(items[0]).toMatchObject({
    id: sale.coaching_pack_id,
    session_count: 10,
    sessions_left: 0,
    is_cancelled: true,
  });

  const data = { coach_user_id: coach.id };
  const answer = await send('admin', 'PATCH', `/coaching-packs/${sale.coaching_pack_id}`, { data });
  expectError(answer, 409, 'coaching_pack_cancelled');
});

test('refuses to cancel a payment that does not exist', async () => {
  const data = { reason: CANCEL_REASON, password: getAccount('admin').password };

  expectError(await send('admin', 'POST', `/payments/${MISSING_ID}/cancel`, { data }), 404, 'payment_not_found');
});
