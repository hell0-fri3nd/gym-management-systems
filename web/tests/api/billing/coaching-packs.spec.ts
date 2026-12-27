import { expect, test } from '@playwright/test';

import { getRegistration, readSignedIn, type RegisteredMember, registerMember } from '../members/registration';
import { expectStatus, send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { createPackage, hideTestPackages, type Package } from './packages';
import { listPacks, listPayments, sellPack } from './sales';
import { saleSchema } from './schemas';

let monthly: Package;
let coaching: Package;
let member: RegisteredMember;
let coach: { id: string; name: string };

const getIds = ({ items }: { items: { id: string }[] }) => items.map(({ id }) => id);

const sell = (memberId: string, changes: Record<string, string> = {}) =>
  send('staff', 'POST', `/members/${memberId}/coaching-packs`, {
    data: { package_id: coaching.id, method: 'cash', coach_user_id: coach.id, ...changes },
  });

test.beforeAll(async () => {
  coach = await readSignedIn('coach');
  monthly = await createPackage();
  coaching = await createPackage({ kind: 'coaching', length: 10, price: '55.00' });
  member = await registerMember(getRegistration(monthly.id));
});

test.afterAll(hideTestPackages);

test('sells packs with their coach and payment, and lists them newest first', async () => {
  const answer = await sell(member.id);
  expectStatus(answer, 201);

  const sale = saleSchema.parse(answer.body);
  expect(answer.headers.location).toBe(`/api/v1/members/${member.id}/coaching-packs`);
  expect(sale).toMatchObject({ amount: 55, membership_id: null, ends_on: null });
  expect((await listPayments(member.id)).items[0]).toMatchObject({
    id: sale.payment_id,
    package_id: coaching.id,
    amount: 55,
    method: 'cash',
  });

  const page = await listPacks(member.id);
  expect(page).toMatchObject({ page: 1, size: 20, total: 1 });
  expect(page.items[0]).toMatchObject({
    id: sale.coaching_pack_id,
    coach_user_id: coach.id,
    coach_name: coach.name,
    package_name: coaching.name,
    session_count: 10,
    sessions_left: 10,
    is_cancelled: false,
  });

  const second = await sellPack(member.id, coaching.id, coach.id);
  const newestFirst = [second.coaching_pack_id, sale.coaching_pack_id];
  expect(getIds(await listPacks(member.id))).toEqual(newestFirst);
  expect(getIds(await listPacks(member.id, '?sort=created_at'))).toEqual([...newestFirst].reverse());
  expect(getIds(await listPacks(member.id, '?size=1&page=2'))).toEqual([sale.coaching_pack_id]);
});

test('shows a member their own packs', async () => {
  const { id } = await readSignedIn('member');

  expect(getIds(await listPacks(id, '', 'member'))).toEqual(getIds(await listPacks(id)));
});

test('hides the packs of someone else from members and coaches', async () => {
  const path = `/members/${member.id}/coaching-packs`;

  expectError(await send('member', 'GET', path), 404, 'member_not_found');
  expectError(await send('coach', 'GET', path), 404, 'member_not_found');
  expectError(await send('staff', 'GET', `/members/${MISSING_ID}/coaching-packs`), 404, 'member_not_found');
});

test('refuses someone who is not a coach', async () => {
  const staff = await readSignedIn('staff');
  const answer = await sell(member.id, { coach_user_id: staff.id });

  expectInvalid(answer, 'coach_user_id');
  expectError(answer, 422, 'coach_not_available');
  expectError(await sell(member.id, { coach_user_id: MISSING_ID }), 422, 'coach_not_available');
});

test('refuses a package of another kind, a hidden one and an unknown one', async () => {
  const hidden = await createPackage({ kind: 'coaching', length: 5, is_on_sale: false });
  const wrongKind = await sell(member.id, { package_id: monthly.id });

  expectInvalid(wrongKind, 'package_id');
  expectError(wrongKind, 422, 'wrong_package_kind');
  expectError(await sell(member.id, { package_id: hidden.id }), 409, 'package_not_on_sale');
  expectError(await sell(member.id, { package_id: MISSING_ID }), 404, 'package_not_found');
});

test('refuses to sell a pack to a member who does not exist', async () => {
  expectError(await sell(MISSING_ID), 404, 'member_not_found');
});

test('asks for the coach', async () => {
  const data = { package_id: coaching.id, method: 'cash' };
  const answer = await send('staff', 'POST', `/members/${member.id}/coaching-packs`, { data });

  expectInvalid(answer, 'coach_user_id');
});

[
  { query: 'size=101', field: 'size' },
  { query: 'page=0', field: 'page' },
  { query: 'sort=coach_name', field: 'sort' },
].forEach(({ query, field }) => {
  test(`refuses the packs of a member with ${query}`, async () => {
    expectInvalid(await send('staff', 'GET', `/members/${member.id}/coaching-packs?${query}`), field);
  });
});
