import { expect, test } from '@playwright/test';

import { createTestPerson } from '../../e2e/support/people';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { registerMember, sellDayPass, toGuest } from './people';
import { listIds, listVisits, readHistory, sendAction, settle, startVisit, undoOpenVisits } from './visits';

const ACTIONS = ['check-in', 'check-out', 'undo'] as const;

test.afterEach(undoOpenVisits);

ACTIONS.forEach((action) => {
  test(`${action} of an unknown visit is refused`, async () => {
    expectError(await sendAction(MISSING_ID, action), 404, 'visit_not_found');
    expectInvalid(await sendAction('not-an-id', action), 'visit_id');
  });
});

test('a visit moves only forward', async () => {
  const waiting = await startVisit({ guest: toGuest(createTestPerson('Waiting Guest')) });
  expectError(await sendAction(waiting.id, 'check-out'), 409, 'visit_not_checked_in');

  const undone = await settle(waiting.id, 'undo');
  expect(undone.state).toBe('undone');
  expect(listIds(await listVisits('waiting'))).not.toContain(waiting.id);
  expectError(await sendAction(waiting.id, 'check-in'), 409, 'visit_not_waiting');
  expectError(await sendAction(waiting.id, 'undo'), 409, 'visit_already_ended');

  const member = await registerMember('Forward Member');
  const inside = await startVisit({ member_user_id: member.id });
  expectError(await sendAction(inside.id, 'check-in'), 409, 'visit_not_waiting');

  await settle(inside.id, 'check-out');
  expectError(await sendAction(inside.id, 'check-out'), 409, 'visit_not_checked_in');
  expectError(await sendAction(inside.id, 'undo'), 409, 'visit_already_ended');
  expect((await readHistory(member.id)).items[0]).toMatchObject({ id: inside.id, state: 'checked_out' });
});

test('naming the member a guest turned out to be joins their visits', async () => {
  const guest = toGuest(createTestPerson('Joining Guest'));
  const before = await startVisit({ guest });
  const guestId = before.person?.id ?? MISSING_ID;
  await settle(before.id, 'check-in', { payment_id: await sellDayPass({ guest_id: guestId }) });
  await settle(before.id, 'check-out');

  const member = await registerMember('Joined Member');
  const waiting = await startVisit({ guest });
  expectError(await sendAction(waiting.id, 'check-in', { member_user_id: MISSING_ID }), 404, 'member_not_found');

  const inside = await settle(waiting.id, 'check-in', { member_user_id: member.id });
  expect(inside).toMatchObject({
    id: waiting.id,
    state: 'checked_in',
    person: { type: 'member', id: member.id, name: member.name },
    membership: { state: 'active' },
    payment_id: null,
  });

  const history = await readHistory(member.id);
  expect(history.total).toBe(2);
  expect(listIds(history.items)).toEqual([waiting.id, before.id]);

  await settle(waiting.id, 'check-out');

  const next = await startVisit({ guest });
  const stranger = await registerMember('Other Member');
  const refused = await sendAction(next.id, 'check-in', { member_user_id: stranger.id });
  expectError(refused, 409, 'guest_already_linked');
});

test('a member already inside cannot be named on a second visit', async () => {
  const member = await registerMember('Inside Member');
  await startVisit({ member_user_id: member.id });
  const waiting = await startVisit({ guest: toGuest(createTestPerson('Second Visit')) });

  const refused = await sendAction(waiting.id, 'check-in', { member_user_id: member.id });
  expectError(refused, 409, 'visit_already_open');

  const listed = (await listVisits('waiting')).find(({ id }) => id === waiting.id);
  expect(listed?.person?.type).toBe('guest');
});
