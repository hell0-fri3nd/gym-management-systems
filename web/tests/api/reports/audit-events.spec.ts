import { expect, test } from '@playwright/test';

import { addDays, toDay } from '../coaching/clock';
import { CANCEL_REASON, cancelPayment, clearSales, createPackage, readPerson, registerMember } from '../coaching/desk';
import { read, send } from '../support/client';
import { createPageSchema, expectError, expectInvalid } from '../support/contract';

import { auditEventSchema } from './schemas';

const PATH = '/audit-events';

const INVALID_FILTERS = [
  { query: 'size=101', field: 'size' },
  { query: 'page=0', field: 'page' },
  { query: 'sort=action', field: 'sort' },
  { query: 'action=Payment', field: 'action.0' },
  { query: 'actor_id=someone', field: 'actor_id' },
  { query: 'outcome=maybe', field: 'outcome' },
  { query: 'from_day=someday', field: 'from_day' },
  { query: 'from_day=2030-01-02&to_day=2030-01-01', field: 'to_day' },
  { query: 'colour=red', field: 'colour' },
];

const readEvents = (query: string) => read('admin', 'GET', `${PATH}?${query}`, createPageSchema(auditEventSchema));

test.afterAll(clearSales);

test('a price, a sale and its cancellation are logged with who, whom and why', async () => {
  const admin = await readPerson('admin');
  const packageSold = await createPackage({ kind: 'membership', length: 30, price: '12.50' });
  const member = await registerMember({ packageId: packageSold.id, soldBy: 'admin' });
  await cancelPayment(member.paymentId);

  const actions = ['package.create', 'payment.create', 'payment.cancel'];
  const query = `size=100&actor_id=${admin.id}&${actions.map((action) => `action=${action}`).join('&')}`;
  const { items } = await readEvents(query);
  const events = items.filter(({ target_label: label }) => label?.startsWith(packageSold.name));
  const [cancelled, sold, created] = events;

  expect(events.map(({ action }) => action)).toEqual([...actions].reverse());
  events.forEach((event) => {
    expect(event).toMatchObject({ actor: { type: 'user', id: admin.id, name: admin.name }, outcome: 'success' });
  });
  expect(created.target_type).toBe('packages');
  expect(created.changes).toContainEqual({ field: 'price', is_value_shown: true, before: null, after: '12.50' });
  expect(sold).toMatchObject({ target_type: 'payments', person_name: member.name, reason: null });
  expect(sold.changes).toContainEqual({
    field: 'member_user_id',
    is_value_shown: false,
    before: null,
    after: null,
  });
  expect(sold.changes).toContainEqual({ field: 'method', is_value_shown: true, before: null, after: 'cash' });
  expect(cancelled).toMatchObject({ person_name: member.name, reason: CANCEL_REASON });
});

test('a refused request is logged', async () => {
  const staff = await readPerson('staff');
  const query = `size=1&action=access.denied&outcome=denied&actor_id=${staff.id}`;
  const before = await readEvents(query);
  expectError(await send('staff', 'GET', PATH), 403);
  const after = await readEvents(query);

  expect(after.total).toBeGreaterThan(before.total);
  expect(after.items[0]).toMatchObject({
    action: 'access.denied',
    outcome: 'denied',
    actor: { type: 'user', id: staff.id, name: staff.name },
  });
});

test('the newest come first by default, and the oldest when asked', async () => {
  const [newest, oldest] = [await readEvents('size=100'), await readEvents('size=100&sort=occurred_at')];
  const toMoments = ({ items }: typeof newest) => items.map((event) => Date.parse(event.occurred_at));

  expect(toMoments(newest)).toEqual(toMoments(newest).sort((first, second) => second - first));
  expect(toMoments(oldest)).toEqual(toMoments(oldest).sort((first, second) => first - second));
  expect((await readEvents('')).size).toBe(20);
});

test('only the days and outcome asked for are listed, and hidden values stay hidden', async () => {
  const [from, to] = [addDays(-7), addDays(0)];
  const { items } = await readEvents(`size=100&from_day=${from}&to_day=${to}&outcome=success`);
  const hidden = items.flatMap(({ changes }) => changes).filter((change) => !change.is_value_shown);

  expect(items.length).toBeGreaterThan(0);
  items.forEach((event) => {
    expect(event.outcome).toBe('success');
    expect(toDay(new Date(event.occurred_at)) >= from).toBe(true);
    expect(toDay(new Date(event.occurred_at)) <= to).toBe(true);
  });
  hidden.forEach((change) => expect(change).toMatchObject({ before: null, after: null }));
  expect(await readEvents('from_day=2100-01-01&to_day=2100-01-02')).toMatchObject({ items: [], total: 0 });
});

test('the log cannot be edited', async () => {
  expectError(await send('admin', 'POST', PATH, { data: { action: 'test.create' } }), 405);
  expectError(await send('admin', 'PATCH', PATH, { data: { action: 'test.create' } }), 405);
  expectError(await send('admin', 'DELETE', PATH), 405);
});

INVALID_FILTERS.forEach(({ query, field }) => {
  test(`the log refuses ${query}`, async () => {
    expectInvalid(await send('admin', 'GET', `${PATH}?${query}`), field);
  });
});
