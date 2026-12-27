import { expect, test } from '@playwright/test';

import { getRegistration, readSignedIn, type RegisteredMember, registerMember } from '../members/registration';
import { send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { createPackage, hideTestPackages } from './packages';
import { listMemberships, renewMembership } from './sales';

let member: RegisteredMember;
let renewalId: string | null;

const getIds = ({ items }: { items: { id: string }[] }) => items.map(({ id }) => id);

test.beforeAll(async () => {
  const monthly = await createPackage();
  member = await registerMember(getRegistration(monthly.id));
  renewalId = (await renewMembership(member.id, monthly.id)).membership_id;
});

test.afterAll(hideTestPackages);

test('lists the memberships of a member, the latest start first', async () => {
  const page = await listMemberships(member.id);

  expect(getIds(page)).toEqual([renewalId, member.membership_id]);
  expect(page).toMatchObject({ page: 1, size: 20, total: 2 });
  expect(await listMemberships(member.id, '', 'admin')).toEqual(page);
});

test('sorts and cuts the memberships into pages', async () => {
  expect(getIds(await listMemberships(member.id, '?sort=starts_on'))).toEqual([member.membership_id, renewalId]);

  const page = await listMemberships(member.id, '?size=1&page=2');
  expect(getIds(page)).toEqual([member.membership_id]);
  expect(page).toMatchObject({ page: 2, size: 1, total: 2 });
});

test('shows a member their own memberships', async () => {
  const { id } = await readSignedIn('member');

  expect(await listMemberships(id, '', 'member')).toEqual(await listMemberships(id));
});

test('hides the memberships of someone else from members and coaches', async () => {
  const path = `/members/${member.id}/memberships`;

  expectError(await send('member', 'GET', path), 404, 'member_not_found');
  expectError(await send('coach', 'GET', path), 404, 'member_not_found');
  expectError(await send('staff', 'GET', `/members/${MISSING_ID}/memberships`), 404, 'member_not_found');
});

[
  { query: 'size=101', field: 'size' },
  { query: 'page=0', field: 'page' },
  { query: 'sort=ends_on', field: 'sort' },
].forEach(({ query, field }) => {
  test(`refuses the memberships of a member with ${query}`, async () => {
    expectInvalid(await send('staff', 'GET', `/members/${member.id}/memberships?${query}`), field);
  });
});
