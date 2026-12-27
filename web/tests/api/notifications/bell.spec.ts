import { expect, test } from '@playwright/test';

import { expectStatus, read, send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { prepareNotice, readBell } from './bell';
import { bellSchema, markedSchema } from './schemas';

let prepared: Awaited<ReturnType<typeof prepareNotice>> = { isNew: false, reason: 'Nothing was prepared.' };

test.beforeAll(async () => {
  prepared = await prepareNotice();
});

test('everyone reads their own bell, the newest first', async () => {
  for (const role of ['admin', 'staff', 'coach', 'member'] as const) {
    const bell = await read(role, 'GET', '/notifications', bellSchema);
    const times = bell.items.map(({ created_at: createdAt }) => Date.parse(createdAt));

    expect(bell).toMatchObject({ page: 1, size: 20 });
    expect(bell.items.length).toBe(Math.min(bell.total, 20));
    expect(times).toEqual(times.toSorted((first, second) => second - first));
  }
});

test('a reminder is new and unread in the bell, with a renewal notice', async () => {
  const { notice, isNew, reason } = prepared;
  test.skip(!isNew, reason);

  const { items, renewal_notice: renewal } = await readBell();

  expect(notice).toMatchObject({ kind: 'renewal_reminder', read_at: null });
  expect(notice?.title).toMatch(/^Your membership (ends|ended) on [A-Z][a-z]+, [A-Z][a-z]{2} \d{1,2}$/);
  expect(notice?.body).toBe(`${renewal?.package_name}. Renew at the front desk with cash or GCash.`);
  expect(items.map(({ id }) => id)).toContain(notice?.id);
  expect(renewal?.notification_id).toBe(notice?.id);
});

test('pages and sorts the bell', async () => {
  const both = await readBell('?sort=created_at&size=2');
  const first = await readBell('?sort=created_at&size=1');
  const second = await readBell('?sort=created_at&size=1&page=2');

  expect(first).toMatchObject({ page: 1, size: 1 });
  expect(second).toMatchObject({ page: 2, size: 1 });
  expect([...first.items, ...second.items]).toEqual(both.items);
});

test('refuses wrong pages, sizes, sorts and unknown filters', async () => {
  const refused = [
    ['size=101', 'size'],
    ['size=0', 'size'],
    ['page=0', 'page'],
    ['sort=title', 'sort'],
    ['user_id=1', 'user_id'],
  ] as const;

  for (const [query, field] of refused) {
    expectInvalid(await send('member', 'GET', `/notifications?${query}`), field);
  }

  expectError(await send('member', 'GET', '/notifications?sort=title'), 422, 'invalid_sort');
});

test('marks every notification as read and keeps when it was first read', async () => {
  const before = await readBell();
  const unread = before.items.filter(({ read_at: readAt }) => readAt === null);
  const { marked_count: markedCount } = await read('member', 'POST', '/notifications/read', markedSchema);
  const after = await readBell();
  const readTimes = new Map(after.items.map(({ id, read_at: readAt }) => [id, readAt]));

  expect(markedCount).toBeGreaterThanOrEqual(unread.length);
  unread.forEach(({ id }) => expect(readTimes.get(id)).toEqual(expect.any(String)));
  before.items
    .filter(({ read_at: readAt }) => readAt !== null)
    .forEach(({ id, read_at: readAt }) => expect(readTimes.get(id)).toBe(readAt));

  await read('member', 'POST', '/notifications/read', markedSchema);

  const again = new Map((await readBell()).items.map(({ id, read_at: readAt }) => [id, readAt]));
  unread.forEach(({ id }) => expect(again.get(id)).toBe(readTimes.get(id)));
});

test('nobody can close a notification of someone else', async () => {
  const { notice, reason } = prepared;
  test.skip(!notice, `${reason} The bell is empty too.`);

  const path = `/notifications/${notice?.id}/dismiss`;

  expectError(await send('staff', 'POST', path), 404, 'notification_not_found');
  expectError(await send('admin', 'POST', path), 404, 'notification_not_found');
  expect((await readBell()).items.map(({ id }) => id)).toContain(notice?.id);
});

test('refuses to close a notification that does not exist or has a wrong id', async () => {
  const missing = await send('member', 'POST', `/notifications/${MISSING_ID}/dismiss`);

  expectError(missing, 404, 'notification_not_found');
  expectInvalid(await send('member', 'POST', '/notifications/not-an-id/dismiss'), 'notification_id');
});

test('a closed notification leaves the bell for good', async () => {
  const { notice, isNew, reason } = prepared;
  test.skip(!isNew, `${reason} Only a notification of this run is closed.`);

  const path = `/notifications/${notice?.id}/dismiss`;

  expectStatus(await send('member', 'POST', path), 204);

  const { items, renewal_notice: renewal } = await readBell();

  expect(items.map(({ id }) => id)).not.toContain(notice?.id);
  expect(renewal).toBeNull();
  expectError(await send('member', 'POST', path), 404, 'notification_not_found');
});
