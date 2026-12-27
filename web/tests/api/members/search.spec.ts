import { expect, test } from '@playwright/test';

import { createPackage, hideTestPackages } from '../billing/packages';
import { read, send } from '../support/client';
import { createPageSchema, expectError, expectInvalid } from '../support/contract';

import { getRegistration, type RegisteredMember, registerMember, searchMembers } from './registration';
import { memberListItemSchema } from './schemas';

let family: string;
let first: RegisteredMember;
let second: RegisteredMember;

const getIds = ({ items }: { items: { id: string }[] }) => items.map(({ id }) => id);

test.beforeAll(async () => {
  const monthly = await createPackage({ length: 30 });
  const weekly = await createPackage({ length: 7 });
  const details = getRegistration(monthly.id);
  family = details.name;
  first = await registerMember({ ...details, name: `${family} A` });
  second = await registerMember({ ...getRegistration(weekly.id), name: `${family} B` });
});

test.afterAll(hideTestPackages);

test('finds members by part of their name, sorted by name', async () => {
  const found = await searchMembers(family.toUpperCase());

  expect(getIds(found)).toEqual([first.id, second.id]);
  expect(found).toMatchObject({ page: 1, size: 20, total: 2 });
});

test('finds a member by contact number', async () => {
  expect(getIds(await searchMembers(first.contact_number))).toEqual([first.id]);
});

test('finds a member by account number', async () => {
  const found = await searchMembers(second.account_number);

  expect(getIds(found)).toEqual([second.id]);
  expect(found.items[0]).toMatchObject({ name: second.name, email: second.email, is_active: true });
});

test('answers an empty page when nobody matches', async () => {
  expect(await searchMembers(`${family} nobody`)).toEqual({ items: [], page: 1, size: 20, total: 0 });
});

test('filters members by the status of their membership', async () => {
  const active = await searchMembers(family, '&status=active');
  const expiring = await searchMembers(family, '&status=expiring');
  const expired = await searchMembers(family, '&status=expired');

  expect(getIds(active)).toEqual([first.id]);
  expect(active.items[0].membership?.status).toBe('active');
  expect(getIds(expiring)).toEqual([second.id]);
  expect(expiring.items[0].membership?.status).toBe('expiring');
  expect(expired.total).toBe(0);
});

['name', 'created_at', 'account_number'].forEach((field) => {
  test(`sorts members by ${field} in both directions`, async () => {
    expect(getIds(await searchMembers(family, `&sort=${field}`))).toEqual([first.id, second.id]);
    expect(getIds(await searchMembers(family, `&sort=-${field}`))).toEqual([second.id, first.id]);
  });
});

test('cuts the list into pages', async () => {
  const page = await searchMembers(family, '&page=2&size=1');

  expect(getIds(page)).toEqual([second.id]);
  expect(page).toMatchObject({ page: 2, size: 1, total: 2 });
  expect(await searchMembers(family, '&page=3&size=1')).toEqual({ items: [], page: 3, size: 1, total: 2 });
});

test('lists members to an admin without a search', async () => {
  const page = await read('admin', 'GET', '/members?size=100', createPageSchema(memberListItemSchema));

  expect(page.size).toBe(100);
  expect(page.total).toBeGreaterThanOrEqual(2);
});

test('refuses to sort by a field that is not allowed', async () => {
  const answer = await send('staff', 'GET', '/members?sort=email');

  expectInvalid(answer, 'sort');
  expectError(answer, 422, 'invalid_sort');
});

[
  { query: 'size=101', field: 'size' },
  { query: 'size=0', field: 'size' },
  { query: 'page=0', field: 'page' },
  { query: 'status=cancelled', field: 'status' },
  { query: 'coach=anyone', field: 'coach' },
].forEach(({ query, field }) => {
  test(`refuses the member list with ${query}`, async () => {
    expectInvalid(await send('staff', 'GET', `/members?${query}`), field);
  });
});
