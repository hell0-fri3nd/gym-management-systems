import { expect, test } from '@playwright/test';

import { getGymToday, toGymDate } from '../../../lib/clock';
import { read, send } from '../support/client';
import { expectInvalid } from '../support/contract';

import { registerMember } from './people';
import { listIds, readHistory, settle, startVisit, undoOpenVisits, visitPageSchema } from './visits';

const DAY_MS = 86_400_000;

const INVALID = [
  { query: 'size=101', field: 'size' },
  { query: 'size=0', field: 'size' },
  { query: 'page=0', field: 'page' },
  { query: 'sort=name', field: 'sort' },
  { query: 'view=everything', field: 'view' },
  { query: 'person_id=someone', field: 'person_id' },
  { query: 'date_from=yesterday', field: 'date_from' },
  { query: 'date_from=2026-02-02&date_to=2026-02-01', field: '' },
] as const;

const VIEWS = ['waiting', 'done_today', 'history'] as const;

test.afterEach(undoOpenVisits);

INVALID.forEach(({ query, field }) => {
  test(`a list with ${query} is refused`, async () => {
    expectInvalid(await send('staff', 'GET', `/visits?${query}`), field);
  });
});

VIEWS.forEach((view) => {
  test(`the ${view} list is paginated, 20 at a time`, async () => {
    const list = await read('admin', 'GET', `/visits?view=${view}`, visitPageSchema);

    expect(list).toMatchObject({ page: 1, size: 20 });
    expect(list.items.length).toBe(Math.min(list.total, 20));
  });
});

test('past visits of one person are paged, sorted and filtered by day', async () => {
  const member = await registerMember('Listed Member');
  const first = await startVisit({ member_user_id: member.id });
  await settle(first.id, 'check-out');
  const second = await startVisit({ member_user_id: member.id });
  await settle(second.id, 'check-out');

  const newestFirst = [second.id, first.id];
  expect(listIds((await readHistory(member.id)).items)).toEqual(newestFirst);
  expect(listIds((await readHistory(member.id, '&sort=-checked_in_at')).items)).toEqual(newestFirst);
  expect(listIds((await readHistory(member.id, '&sort=checked_in_at')).items)).toEqual([first.id, second.id]);

  const lastPage = await readHistory(member.id, '&size=1&page=2');
  expect(lastPage).toMatchObject({ page: 2, size: 1, total: 2 });
  expect(listIds(lastPage.items)).toEqual([first.id]);

  const pastEnd = await readHistory(member.id, '&size=1&page=3');
  expect(pastEnd).toEqual({ items: [], page: 3, size: 1, total: 2 });

  const today = getGymToday();
  const yesterday = toGymDate(new Date(Date.now() - DAY_MS));
  const tomorrow = toGymDate(new Date(Date.now() + DAY_MS));
  expect((await readHistory(member.id, `&date_from=${today}&date_to=${today}`)).total).toBe(2);
  expect((await readHistory(member.id, `&date_to=${yesterday}`)).total).toBe(0);
  expect((await readHistory(member.id, `&date_from=${tomorrow}`)).total).toBe(0);
});
