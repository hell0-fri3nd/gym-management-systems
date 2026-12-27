import { expect, test } from '@playwright/test';

import { getGymToday } from '../../../lib/clock';
import { getRegistration, type RegisteredMember, registerMember } from '../members/registration';
import { read, send } from '../support/client';
import { createPageSchema, expectInvalid, MISSING_ID } from '../support/contract';

import { addDays } from './dates';
import { createPackage, hideTestPackages } from './packages';
import { cancelPayment, listPayments, recordPayment } from './sales';
import { paymentSchema } from './schemas';

let member: RegisteredMember;
let dayPassPaymentId: string;

const getIds = ({ items }: { items: { id: string }[] }) => items.map(({ id }) => id);

test.beforeAll(async () => {
  const monthly = await createPackage();
  const dayPass = await createPackage({ kind: 'day_pass', length: 1 });
  member = await registerMember(getRegistration(monthly.id));
  const sale = await recordPayment('staff', { package_id: dayPass.id, method: 'gcash', member_user_id: member.id });
  dayPassPaymentId = sale.payment_id;
  await cancelPayment(dayPassPaymentId);
});

test.afterAll(hideTestPackages);

test('lists the payments of a person, newest first, with the cancelled ones', async () => {
  const page = await listPayments(member.id);

  expect(getIds(page)).toEqual([dayPassPaymentId, member.payment_id]);
  expect(page).toMatchObject({ page: 1, size: 20, total: 2 });
  expect(page.items[0].cancelled_at).not.toBeNull();
  expect(page.items[1].cancelled_at).toBeNull();
});

test('sorts payments from the oldest', async () => {
  expect(getIds(await listPayments(member.id, '&sort=created_at'))).toEqual([member.payment_id, dayPassPaymentId]);
});

test('cuts the payments into pages', async () => {
  const page = await listPayments(member.id, '&size=1&page=2');

  expect(getIds(page)).toEqual([member.payment_id]);
  expect(page).toMatchObject({ page: 2, size: 1, total: 2 });
});

test('filters payments by method', async () => {
  expect(getIds(await listPayments(member.id, '&method=cash'))).toEqual([member.payment_id]);
  expect(getIds(await listPayments(member.id, '&method=gcash'))).toEqual([dayPassPaymentId]);
});

test('filters payments by the day at the gym', async () => {
  const today = getGymToday();

  expect((await listPayments(member.id, `&day=${today}`)).total).toBe(2);
  expect((await listPayments(member.id, `&day=${addDays(today, -1)}`)).total).toBe(0);
});

test('lists the payments of today to an admin', async () => {
  const path = `/payments?size=100&day=${getGymToday()}`;
  const page = await read('admin', 'GET', path, createPageSchema(paymentSchema));

  expect(page.size).toBe(100);
  expect(getIds(page)).toEqual(expect.arrayContaining([member.payment_id, dayPassPaymentId]));
});

test('answers an empty page for someone who never paid', async () => {
  expect(await listPayments(MISSING_ID)).toEqual({ items: [], page: 1, size: 20, total: 0 });
});

[
  { query: 'size=101', field: 'size' },
  { query: 'page=0', field: 'page' },
  { query: 'sort=amount', field: 'sort' },
  { query: 'day=today', field: 'day' },
  { query: 'method=card', field: 'method' },
  { query: 'person_id=someone', field: 'person_id' },
  { query: 'cancelled=true', field: 'cancelled' },
].forEach(({ query, field }) => {
  test(`refuses the payment list with ${query}`, async () => {
    expectInvalid(await send('staff', 'GET', `/payments?${query}`), field);
  });
});
