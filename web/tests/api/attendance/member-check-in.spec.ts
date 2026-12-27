import { expect, test } from '@playwright/test';

import { expectStatus, send } from '../support/client';
import { expectError } from '../support/contract';

import { readOwnId, registerMember, sellDayPass } from './people';
import { visitSchema } from './schemas';
import { listIds, listVisits, readHistory, settle, startVisit, trackVisit, undoOpenVisits } from './visits';

test.afterEach(undoOpenVisits);

test('Staff check in a member by name, once, and check them out', async () => {
  const member = await registerMember('Desk Member');
  const staffId = await readOwnId('staff');

  const answer = await send('staff', 'POST', '/visits', { data: { member_user_id: member.id } });
  expectStatus(answer, 201);
  const visit = trackVisit(visitSchema.parse(answer.body));

  expect(answer.headers.location).toBe(`/api/v1/visits/${visit.id}`);
  expect(visit).toMatchObject({
    state: 'checked_in',
    method: 'staff',
    name: member.name,
    email: member.email,
    contact_number: member.contactNumber,
    person: { type: 'member', id: member.id, name: member.name },
    membership: { state: 'active' },
    handled_by: { id: staffId },
    checked_out_at: null,
    payment_id: null,
    warning: null,
  });
  expect(visit.checked_in_at).not.toBeNull();
  expect(listIds(await listVisits('done_today'))).toContain(visit.id);

  const again = await send('admin', 'POST', '/visits', { data: { member_user_id: member.id } });
  expectError(again, 409, 'visit_already_open');

  const ended = await settle(visit.id, 'check-out');
  expect(ended).toMatchObject({ id: visit.id, state: 'checked_out', checked_in_at: visit.checked_in_at });
  expect(ended.checked_out_at).not.toBeNull();

  const history = await readHistory(member.id);
  expect(history.total).toBe(1);
  expect(history.items[0]).toMatchObject({ id: visit.id, checked_out_at: ended.checked_out_at });
});

test('a second check-in within 2 hours warns Staff', async () => {
  const member = await registerMember('Repeat Member');
  const first = await startVisit({ member_user_id: member.id });
  await settle(first.id, 'check-out');

  const second = await startVisit({ member_user_id: member.id });

  expect(second.id).not.toBe(first.id);
  expect(second.warning).toEqual({ code: 'repeat_check_in', checked_in_at: first.checked_in_at });

  const listed = (await listVisits('done_today')).filter(({ person }) => person?.id === member.id);
  expect(listIds(listed)).toEqual([second.id, first.id]);
  expect(listed[0]?.warning).toEqual(second.warning);
  expect(listed[1]?.warning).toBeNull();
});

test('an undone check-in gives no warning to the next one', async () => {
  const member = await registerMember('Undone Member');
  const first = await startVisit({ member_user_id: member.id });
  await settle(first.id, 'undo');

  const second = await startVisit({ member_user_id: member.id });

  expect(second.warning).toBeNull();
  expect(listIds((await readHistory(member.id)).items)).toEqual([second.id]);
});

test('a member with no running membership comes in only with a day pass', async () => {
  const member = await registerMember('Future Member', { startsInDays: 3 });

  const refused = await send('staff', 'POST', '/visits', { data: { member_user_id: member.id } });
  expectError(refused, 409, 'membership_ended');
  expect((await readHistory(member.id)).total).toBe(0);

  const paymentId = await sellDayPass({ member_user_id: member.id });
  const visit = await startVisit({ member_user_id: member.id, payment_id: paymentId });

  expect(visit).toMatchObject({ state: 'checked_in', payment_id: paymentId, person: { id: member.id } });
});
