import { expect, test } from '@playwright/test';

import { type Caller, read, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { CONVERSATION_STATUSES, conversationPageSchema } from './schemas';

const PATH = '/messenger/conversations';

const list = (query = '', caller: Caller = 'staff') => read(caller, 'GET', `${PATH}${query}`, conversationPageSchema);

const toManilaDay = (moment: string): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(moment));

test('Staff and an Admin list the conversations, the latest first', async () => {
  for (const caller of ['staff', 'admin'] as const) {
    const { items, page, size, total } = await list('', caller);
    const times = items.map(({ last_message_at: lastMessageAt }) => Date.parse(lastMessageAt));

    expect({ page, size }).toEqual({ page: 1, size: 20 });
    expect(items.length).toBe(Math.min(total, 20));
    expect(times).toEqual(times.toSorted((first, second) => second - first));
  }
});

test('pages and sorts from the oldest', async () => {
  const both = await list('?sort=last_message_at&size=2');
  const first = await list('?sort=last_message_at&size=1');
  const second = await list('?sort=last_message_at&size=1&page=2');

  expect(first).toMatchObject({ page: 1, size: 1 });
  expect(second).toMatchObject({ page: 2, size: 1 });
  expect([...first.items, ...second.items]).toEqual(both.items);
});

test('filters by status', async () => {
  for (const status of CONVERSATION_STATUSES) {
    const { items } = await list(`?status=${status}&size=100`);

    expect(items.every((item) => item.status === status)).toBe(true);
  }
});

test('filters by the day of the last message in Manila', async () => {
  const oldest = (await list('?sort=last_message_at&size=1')).items.at(0);
  const day = toManilaDay(oldest?.last_message_at ?? new Date().toISOString());
  const { items } = await list(`?day=${day}&sort=last_message_at&size=100`);

  expect(items.every(({ last_message_at: lastMessageAt }) => toManilaDay(lastMessageAt) === day)).toBe(true);
  if (oldest) expect(items.at(0)?.id).toBe(oldest.id);
  expect((await list('?day=2000-01-01')).total).toBe(0);
});

test('refuses wrong pages, sizes, sorts and filters', async () => {
  const refused = [
    ['size=101', 'size'],
    ['size=0', 'size'],
    ['page=0', 'page'],
    ['sort=first_name', 'sort'],
    ['status=closed', 'status'],
    ['day=yesterday', 'day'],
    ['sender_id=1', 'sender_id'],
  ] as const;

  for (const [query, field] of refused) {
    expectInvalid(await send('staff', 'GET', `${PATH}?${query}`), field);
  }

  expectError(await send('staff', 'GET', `${PATH}?sort=first_name`), 422, 'invalid_sort');
});
