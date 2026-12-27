import { expect, test } from '@playwright/test';
import type { z } from 'zod';

import { getRegistration, registerMember } from '../members/registration';
import { type Caller, read, send } from '../support/client';
import { createPageSchema, expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { createPackage, hideTestPackages, type Package } from './packages';
import { cancelPayment } from './sales';
import { packageListItemSchema, packageSchema } from './schemas';

let shown: Package;
let hidden: Package;

const NEWEST = '/packages?size=100&sort=-created_at';
const listPackages = (caller: Caller, path = NEWEST) =>
  read(caller, 'GET', path, createPageSchema(packageListItemSchema));

const findPackage = async (caller: Caller, id: string) =>
  (await listPackages(caller)).items.find((item) => item.id === id);

const sortNumbers = (values: number[]) => [...values].sort((left, right) => left - right);
const getPrice = ({ price }: z.infer<typeof packageSchema>) => price;

test.beforeAll(async () => {
  shown = await createPackage({ length: 30, price: '25.50' });
  hidden = await createPackage({ kind: 'coaching', length: 5, is_on_sale: false });
});

test.afterAll(hideTestPackages);

test('lists a package on sale to every role', async () => {
  for (const role of ['admin', 'staff', 'coach', 'member'] as const) {
    expect(await findPackage(role, shown.id), role).toMatchObject(shown);
  }
});

test('lists hidden packages only to staff and admins', async () => {
  expect(await findPackage('staff', hidden.id)).toMatchObject(hidden);
  expect(await findPackage('admin', hidden.id)).toMatchObject(hidden);

  for (const role of ['coach', 'member'] as const) {
    const { items } = await listPackages(role);
    expect(items.filter((item) => !item.is_on_sale || item.id === hidden.id), role).toEqual([]);
  }
});

test('reads one package', async () => {
  expect(await read('member', 'GET', `/packages/${shown.id}`, packageSchema)).toEqual(shown);
  expect(await read('staff', 'GET', `/packages/${hidden.id}`, packageSchema)).toEqual(hidden);
});

test('does not find a hidden package for a member or a coach, nor an unknown one', async () => {
  expectError(await send('member', 'GET', `/packages/${hidden.id}`), 404, 'package_not_found');
  expectError(await send('coach', 'GET', `/packages/${hidden.id}`), 404, 'package_not_found');
  expectError(await send('admin', 'GET', `/packages/${MISSING_ID}`), 404, 'package_not_found');
  expectInvalid(await send('admin', 'GET', '/packages/monthly'), 'package_id');
});

test('shows only an admin how many were sold this month, without the cancelled ones', async () => {
  const member = await registerMember(getRegistration(shown.id));

  expect((await findPackage('admin', shown.id))?.sold_this_month).toBe(1);
  expect((await findPackage('staff', shown.id))?.sold_this_month).toBeNull();
  expect((await findPackage('member', shown.id))?.sold_this_month).toBeNull();

  await cancelPayment(member.payment_id);

  expect((await findPackage('admin', shown.id))?.sold_this_month).toBe(0);
});

test('filters packages by kind', async () => {
  const { items } = await listPackages('staff', `${NEWEST}&kind=coaching`);

  expect(items.map(({ id }) => id)).toContain(hidden.id);
  expect(items.filter(({ kind }) => kind !== 'coaching')).toEqual([]);
});

test('sorts packages by price, cheapest first unless asked otherwise', async () => {
  const byDefault = (await listPackages('staff', '/packages?size=100')).items.map(getPrice);
  const descending = (await listPackages('staff', '/packages?size=100&sort=-price')).items.map(getPrice);

  expect(byDefault).toEqual(sortNumbers(byDefault));
  expect(descending).toEqual(sortNumbers(descending).reverse());
});

test('sorts packages by when they were added', async () => {
  const ids = (await listPackages('staff')).items.map(({ id }) => id);

  expect(ids).toEqual(expect.arrayContaining([shown.id, hidden.id]));
  expect(ids.indexOf(hidden.id)).toBeLessThan(ids.indexOf(shown.id));
});

test('gives 20 packages a page unless asked otherwise', async () => {
  const byDefault = await listPackages('staff', '/packages');
  const small = await listPackages('staff', '/packages?size=1&page=2');

  expect(byDefault).toMatchObject({ page: 1, size: 20 });
  expect(byDefault.items).toHaveLength(Math.min(byDefault.total, 20));
  expect(small).toMatchObject({ page: 2, size: 1 });
  expect(small.items).toHaveLength(1);
});

[
  { query: 'size=101', field: 'size' },
  { query: 'page=0', field: 'page' },
  { query: 'sort=length', field: 'sort' },
  { query: 'kind=sauna', field: 'kind' },
  { query: 'is_on_sale=false', field: 'is_on_sale' },
].forEach(({ query, field }) => {
  test(`refuses the package list with ${query}`, async () => {
    expectInvalid(await send('staff', 'GET', `/packages?${query}`), field);
  });
});
