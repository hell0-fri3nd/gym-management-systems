import { expect, test } from '@playwright/test';
import type { z } from 'zod';

import { getGymToday } from '../../../lib/clock';
import { getRegistration, type RegisteredMember, registerMember } from '../members/registration';
import { type Caller, read, send } from '../support/client';
import { createPageSchema, expectInvalid } from '../support/contract';

import { addDays } from './dates';
import { createPackage, hideTestPackages, type Package } from './packages';
import { renewMembership } from './sales';
import { renewalSchema } from './schemas';

type Renewal = z.infer<typeof renewalSchema>;

let weekly: Package;
let monthly: Package;
let ending: RegisteredMember;
let active: RegisteredMember;

const listRenewals = (query: string, caller: Caller = 'staff') =>
  read(caller, 'GET', `/memberships?${query}`, createPageSchema(renewalSchema));

const listAllRenewals = async (query: string): Promise<Renewal[]> => {
  const items: Renewal[] = [];

  for (let page = 1, total = 1; items.length < total; page += 1) {
    const answer = await listRenewals(`size=100&page=${page}&${query}`);

    if (answer.items.length === 0) break;

    items.push(...answer.items);
    total = answer.total;
  }

  return items;
};

const findRenewal = async (memberId: string, query: string) =>
  (await listAllRenewals(query)).find(({ member_user_id: id }) => id === memberId);

test.beforeAll(async () => {
  weekly = await createPackage({ length: 7 });
  monthly = await createPackage({ length: 30 });
  ending = await registerMember(getRegistration(weekly.id));
  active = await registerMember(getRegistration(monthly.id));
});

test.afterAll(hideTestPackages);

test('lists a member whose membership is about to end, until they renew', async () => {
  expect(await findRenewal(ending.id, 'status=expiring&sort=-ends_on')).toEqual({
    membership_id: ending.membership_id,
    member_user_id: ending.id,
    member_name: ending.name,
    contact_number: ending.contact_number,
    email: ending.email,
    account_number: ending.account_number,
    package_id: weekly.id,
    package_name: weekly.name,
    ends_on: addDays(getGymToday(), 6),
    status: 'expiring',
  });
  expect(await findRenewal(ending.id, 'sort=-ends_on')).toMatchObject({ membership_id: ending.membership_id });
  expect(await findRenewal(ending.id, 'status=expired&sort=-ends_on')).toBeUndefined();

  await renewMembership(ending.id, monthly.id);

  expect(await findRenewal(ending.id, 'sort=-ends_on')).toBeUndefined();
});

test('leaves out a member whose membership is far from its end', async () => {
  expect(await findRenewal(active.id, 'sort=-ends_on')).toBeUndefined();
});

test('filters by status, and by default sorts by the earliest end', async () => {
  const today = getGymToday();
  const expired = await listRenewals('status=expired&size=100');
  const expiring = await listRenewals('status=expiring&size=100', 'admin');
  const ends = (await listRenewals('size=100')).items.map(({ ends_on: endsOn }) => endsOn);
  const descending = (await listRenewals('size=100&sort=-ends_on')).items.map(({ ends_on: endsOn }) => endsOn);

  expect(expired.items.filter((item) => item.status !== 'expired' || item.ends_on >= today)).toEqual([]);
  expect(expiring.items.filter((item) => item.status !== 'expiring' || item.ends_on < today)).toEqual([]);
  expect(ends).toEqual([...ends].sort());
  expect(descending).toEqual([...descending].sort().reverse());
});

[
  { query: 'size=101', field: 'size' },
  { query: 'page=0', field: 'page' },
  { query: 'sort=name', field: 'sort' },
  { query: 'status=active', field: 'status' },
].forEach(({ query, field }) => {
  test(`refuses the renewal list with ${query}`, async () => {
    expectInvalid(await send('staff', 'GET', `/memberships?${query}`), field);
  });
});
