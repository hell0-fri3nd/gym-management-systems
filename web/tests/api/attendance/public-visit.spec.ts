import { expect, test } from '@playwright/test';

import { createTestPerson } from '../../e2e/support/people';
import { expectError, expectInvalid } from '../support/contract';

import { registerMember, sellDayPass, toGuest } from './people';
import { CODE_ENDPOINTS, findOnlyVisitOf, leaveByPhone, readPhone, sendCode, sendForm, sendFormAtGym } from './phone';
import { listIds, listVisits, settle, undoOpenVisits } from './visits';

test.afterEach(undoOpenVisits);

CODE_ENDPOINTS.forEach((endpoint) => {
  test(`${endpoint.method} ${endpoint.path} needs a visit code that exists`, async () => {
    expectInvalid(await sendCode(endpoint), 'X-Visit-Code');
    expectError(await sendCode(endpoint, 'x'.repeat(43)), 404, 'visit_not_found');
  });
});

test('a member checks out by phone, and the code is worthless after that', async () => {
  const member = await registerMember('Phone Member');
  const sent = await sendFormAtGym(toGuest(member));
  const seen = await findOnlyVisitOf(member.email);

  const left = await leaveByPhone(sent.visit_code);
  expect(left).toMatchObject({ state: 'checked_out', name: member.name, checked_in_at: sent.checked_in_at });
  expect(left.checked_out_at).not.toBeNull();

  const listed = (await listVisits('done_today')).find(({ id }) => id === seen.id);
  expect(listed).toMatchObject({ state: 'checked_out', checked_out_at: left.checked_out_at });

  for (const endpoint of CODE_ENDPOINTS) {
    expectError(await sendCode(endpoint, sent.visit_code), 404, 'visit_ended');
  }
});

test('a guest waits to come in, asks to leave, and Staff settle both', async () => {
  const guest = createTestPerson('Phone Guest');
  const { visit_code: code, ...sent } = await sendForm(toGuest(guest));

  expect(sent).toMatchObject({ state: 'waiting', name: guest.name, checked_in_at: null });
  expect(await readPhone(code)).toEqual(sent);
  expectError(await sendCode(CODE_ENDPOINTS[2], code), 409, 'visit_not_checked_in');

  const seen = await findOnlyVisitOf(guest.email);
  const guestId = seen.person?.id ?? '';
  expect(seen.person).toEqual({ type: 'guest', id: guestId, name: guest.name });

  await settle(seen.id, 'check-in', { payment_id: await sellDayPass({ guest_id: guestId }) });
  expect((await readPhone(code)).state).toBe('checked_in');

  const leaving = await leaveByPhone(code);
  expect(leaving).toMatchObject({ state: 'waiting_to_leave', checked_out_at: null });
  expect(leaving.leave_requested_at).not.toBeNull();

  expect(await leaveByPhone(code)).toEqual(leaving);
  expect(listIds(await listVisits('waiting'))).toContain(seen.id);

  const out = await settle(seen.id, 'check-out');
  expect(out).toMatchObject({ state: 'checked_out', leave_requested_at: leaving.leave_requested_at });
  expectError(await sendCode(CODE_ENDPOINTS[0], code), 404, 'visit_ended');
});
