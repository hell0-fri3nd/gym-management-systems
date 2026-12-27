import { expect, test } from '@playwright/test';

import { getAccount } from '../../e2e/support/env';
import { canTryWrongPassword, TOO_MANY_TRIES } from '../../e2e/support/wrong-password';
import { getRegistration, registerMember } from '../members/registration';
import { read, send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { changePackage, createPackage, getNewPackage, hideTestPackages, type Package } from './packages';
import { listMemberships, listPayments } from './sales';
import { packageSchema } from './schemas';

let saved: Package;

const readPackage = (id: string) => read('admin', 'GET', `/packages/${id}`, packageSchema);
const getPassword = () => getAccount('admin').password;

test.beforeAll(async () => {
  saved = await createPackage({ price: '25.50' });
});

test.afterAll(hideTestPackages);

test('adds a package that stays hidden until it is put on sale', async () => {
  const data = { ...getNewPackage({ kind: 'coaching', length: 8, price: '99.99' }), is_on_sale: undefined };
  const answer = await send('admin', 'POST', '/packages', { data });
  expect(answer.status, answer.text).toBe(201);

  const added = packageSchema.parse(answer.body);
  expect(answer.headers.location).toBe(`/api/v1/packages/${added.id}`);
  expect(added).toMatchObject({ name: data.name, kind: 'coaching', length: 8, price: 99.99, is_on_sale: false });
  expect(await readPackage(added.id)).toEqual(added);
});

test('refuses a name that another package has', async () => {
  const other = await createPackage({ is_on_sale: false });
  const added = await send('admin', 'POST', '/packages', { data: { ...getNewPackage(), name: saved.name } });
  const renamed = await send('admin', 'PATCH', `/packages/${other.id}`, {
    data: { name: saved.name, password: getPassword() },
  });

  expectError(added, 409, 'package_name_taken');
  expectError(renamed, 409, 'package_name_taken');
  expect(await readPackage(other.id)).toEqual(other);
});

test('refuses to add a package with a wrong password', async () => {
  test.skip(!(await canTryWrongPassword('admin')), TOO_MANY_TRIES);

  const data = { ...getNewPackage(), password: 'not-the-password-of-anyone' };
  const answer = await send('admin', 'POST', '/packages', { data });

  expectInvalid(answer, 'password');
  expectError(answer, 422, 'wrong_password');
});

test('refuses a day pass longer than one day', async () => {
  const answer = await send('admin', 'POST', '/packages', { data: getNewPackage({ kind: 'day_pass', length: 2 }) });

  expectInvalid(answer, 'length');
  expectError(answer, 422, 'invalid_length');
});

[
  { field: 'name', value: '   ' },
  { field: 'name', value: 'x'.repeat(101) },
  { field: 'kind', value: 'sauna' },
  { field: 'length', value: 0 },
  { field: 'price', value: '-1.00' },
  { field: 'price', value: '1.005' },
  { field: 'password', value: undefined },
  { field: 'currency', value: 'USD' },
].forEach(({ field, value }) => {
  test(`refuses a new package with ${field} set to ${JSON.stringify(value)}`, async () => {
    const data = { ...getNewPackage(), [field]: value };

    expectInvalid(await send('admin', 'POST', '/packages', { data }), field);
  });
});

test('changes only the fields that are sent', async () => {
  const before = await createPackage({ length: 30, is_on_sale: false });
  const changed = await changePackage(before.id, { price: '31.25', length: 45 });

  expect(changed).toEqual({ ...before, price: 31.25, length: 45 });
  expect(await readPackage(before.id)).toEqual(changed);
});

test('keeps what was already sold when the price, length and sale change', async () => {
  const sold = await createPackage({ length: 30, price: '25.50' });
  const member = await registerMember(getRegistration(sold.id));
  const membershipsBefore = await listMemberships(member.id);

  await changePackage(sold.id, { price: '40.00', length: 60, is_on_sale: false });

  const payments = await listPayments(member.id);
  expect(payments.items.map(({ amount }) => amount)).toEqual([25.5]);
  expect(await listMemberships(member.id)).toEqual(membershipsBefore);

  const data = { kind: 'coaching', password: getPassword() };
  expectError(await send('admin', 'PATCH', `/packages/${sold.id}`, { data }), 409, 'package_sold');
  expect((await readPackage(sold.id)).kind).toBe('membership');
});

[
  { field: 'price', value: null },
  { field: 'is_on_sale', value: null },
  { field: 'length', value: -5 },
  { field: 'password', value: undefined },
].forEach(({ field, value }) => {
  test(`refuses to change a package with ${field} set to ${JSON.stringify(value)}`, async () => {
    const data = { name: saved.name, password: getPassword(), [field]: value };

    expectInvalid(await send('admin', 'PATCH', `/packages/${saved.id}`, { data }), field);
  });
});

test('refuses to change a package that does not exist', async () => {
  const data = { price: '10.00', password: getPassword() };

  expectError(await send('admin', 'PATCH', `/packages/${MISSING_ID}`, { data }), 404, 'package_not_found');
});
