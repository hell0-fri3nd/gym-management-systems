import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { read, send } from '../support/client';
import { createPageSchema, expectError, MISSING_ID } from '../support/contract';

import { getPackageId, readOwnId } from './people';
import { ownVisitSchema, summarySchema } from './schemas';
import { listIds, listVisits, readHistory, settle, startVisit } from './visits';

const ownPageSchema = createPageSchema(ownVisitSchema);
const membershipPageSchema = z.object({ items: z.array(z.object({ status: z.string().nullable() })) });

const RUNNING = ['active', 'expiring'];
const PRESENT = ['checked_in', 'waiting_to_leave'];

const readOwnVisits = () => read('member', 'GET', '/visits?size=100', ownPageSchema);

const readSummary = () => read('member', 'GET', '/visits/summary', summarySchema);

const askToEnter = () => read('member', 'POST', '/visits/current', ownVisitSchema);

const checkOut = () => read('member', 'POST', '/visits/current/check-out', ownVisitSchema);

const readCurrent = () => read('member', 'GET', '/visits/current', ownVisitSchema);

const leaveGym = async (): Promise<void> => {
  const { items } = await readOwnVisits();

  if (PRESENT.includes(items[0]?.state ?? '')) await checkOut();
};

test.beforeAll(async () => {
  const path = `/members/${await readOwnId('member')}/memberships`;
  const { items } = await read('staff', 'GET', `${path}?size=100`, membershipPageSchema);

  if (items.some(({ status }) => RUNNING.includes(status ?? ''))) return;

  await read('admin', 'POST', path, z.unknown(), {
    status: 201,
    data: { package_id: await getPackageId('membership'), method: 'cash' },
  });
});

test.beforeEach(leaveGym);
test.afterEach(leaveGym);

test('a member asks to enter, Staff approve, they check out, and their totals count it once', async () => {
  const listBefore = await readOwnVisits();
  const totalsBefore = await readSummary();

  const waiting = await askToEnter();
  expect(waiting).toMatchObject({ state: 'waiting', method: 'app', checked_in_at: null });
  expect(await askToEnter()).toEqual(waiting);
  expectError(await send('member', 'POST', '/visits/current/check-out'), 409, 'visit_not_checked_in');
  await settle(waiting.id, 'check-in');

  const inside = await readCurrent();
  expect(inside).toMatchObject({ state: 'checked_in', method: 'app', checked_out_at: null });
  expect(inside.checked_in_at).not.toBeNull();

  const listInside = await readOwnVisits();
  expect(listInside.total).toBe(listBefore.total + 1);
  expect(listInside.items[0]).toEqual(inside);

  const outside = await checkOut();
  expect(outside).toMatchObject({ id: inside.id, state: 'checked_out', checked_in_at: inside.checked_in_at });
  expect(outside.checked_out_at).not.toBeNull();

  const listAfter = await readOwnVisits();
  expect(listAfter.total).toBe(listInside.total);
  expect(listAfter.items[0]).toEqual(outside);

  const totalsAfter = await readSummary();
  expect(totalsAfter).toMatchObject({
    month_count: totalsBefore.month_count + 1,
    previous_month_count: totalsBefore.previous_month_count,
    year_count: totalsBefore.year_count + 1,
  });
  expect(totalsAfter.longest_weekly_streak).toBeGreaterThanOrEqual(totalsBefore.longest_weekly_streak);
});

test('a member checked in by Staff can check out, and never sees who handled it', async () => {
  const memberId = await readOwnId('member');
  const visit = await startVisit({ member_user_id: memberId });
  const outside = await checkOut();

  expect(outside).toMatchObject({ id: visit.id, method: 'staff', state: 'checked_out' });

  const seenByStaff = (await listVisits('done_today')).find(({ id }) => id === visit.id);
  expect(seenByStaff?.handled_by?.id).toBe(await readOwnId('staff'));
});

test('a member lists only their own past visits', async () => {
  const memberId = await readOwnId('member');
  const own = await readOwnVisits();
  const seenByStaff = await readHistory(memberId, '&size=100');

  expect(own.total).toBe(seenByStaff.total);
  expect(listIds(own.items)).toEqual(listIds(seenByStaff.items));

  const byOwnId = await read('member', 'GET', `/visits?size=100&person_id=${memberId}`, ownPageSchema);
  expect(byOwnId).toEqual(own);
});

test('a member cannot ask for the visits of other people', async () => {
  for (const query of [`person_id=${MISSING_ID}`, 'view=waiting', 'view=done_today']) {
    expectError(await send('member', 'GET', `/visits?${query}`), 403);
  }
});
