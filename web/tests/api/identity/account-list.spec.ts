import { expect } from '@playwright/test';

import { createTestPerson } from '../../e2e/support/people';
import { expectStatus, read, send } from '../support/client';
import { createPageSchema, expectInvalid } from '../support/contract';

import { test } from './fixtures';
import { accountSchema } from './schemas';
import { expectRuleBroken } from './session';

const accountPageSchema = createPageSchema(accountSchema);

const REFUSED_QUERIES = [
  ['size', 'size=101'],
  ['size', 'size=0'],
  ['page', 'page=0'],
  ['role.0', 'role=owner'],
  ['is_active', 'is_active=maybe'],
  ['search', `search=${'a'.repeat(201)}`],
  ['unknown', 'unknown=1'],
] as const;

const listAccounts = (query: string) => read('admin', 'GET', `/users?${query}`, accountPageSchema);

const listNames = async (query: string) => (await listAccounts(query)).items.map(({ name }) => name);

test('the list starts with the first 20 accounts', async () => {
  const { items, page, size, total } = await listAccounts('');

  expect({ page, size }).toEqual({ page: 1, size: 20 });
  expect(items).toHaveLength(Math.min(total, 20));
});

test('accounts are found, sorted, paged and filtered', async ({ createAccount }) => {
  const { name: stem } = createTestPerson('List');
  const search = `search=${encodeURIComponent(stem)}`;
  const second = await createAccount({ name: `${stem} B`, roles: ['coach'] });
  const first = await createAccount({ name: `${stem} A` });
  const both = [first.name, second.name];

  await test.step('search', async () => {
    expect(await listNames(search)).toEqual(both);
    expect(await listNames(`search=${first.contact_number}`)).toEqual([first.name]);
    expect(await listAccounts(`search=${crypto.randomUUID()}`)).toMatchObject({ items: [], total: 0 });
  });

  await test.step('sort', async () => {
    expect(await listNames(`${search}&sort=-name`)).toEqual(both.toReversed());
    expect(await listNames(`${search}&sort=created_at`)).toEqual(both.toReversed());
    expect(await listNames(`${search}&sort=-created_at`)).toEqual(both);
  });

  await test.step('page', async () => {
    const secondPage = await listAccounts(`${search}&page=2&size=1`);

    expect(secondPage).toMatchObject({ page: 2, size: 1, total: 2, items: [{ id: second.id }] });
    expect(await listAccounts(`${search}&page=3&size=1`)).toMatchObject({ items: [], total: 2 });
  });

  await test.step('role and state', async () => {
    expect(await listNames(`${search}&role=coach`)).toEqual([second.name]);
    expect(await listNames(`${search}&role=coach&role=staff`)).toEqual(both);
    expectStatus(await send('admin', 'PATCH', `/users/${first.id}`, { data: { is_active: false } }), 200);
    expect(await listNames(`${search}&is_active=false`)).toEqual([first.name]);
    expect(await listNames(`${search}&is_active=true`)).toEqual([second.name]);
  });
});

test('a field that does not sort is refused', async () => {
  expectRuleBroken(await send('admin', 'GET', '/users?sort=contact_number'), 'invalid_sort', 'sort');
});

REFUSED_QUERIES.forEach(([field, query]) => {
  test(`?${query.slice(0, 20)} is refused`, async () => {
    expectInvalid(await send('admin', 'GET', `/users?${query}`), field);
  });
});
