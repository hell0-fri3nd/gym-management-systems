import { expect, test } from '@playwright/test';

import { createTestPerson } from '../../e2e/support/people';
import { send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { readOwnId, sellDayPass, toGuest } from './people';
import type { Visit } from './schemas';
import { listIds, listVisits, readHistory, sendAction, settle, startVisit, undoOpenVisits } from './visits';

test.afterEach(undoOpenVisits);

const getPersonId = ({ person }: Visit): string => {
  if (!person) throw new Error('Expected a visit with a person.');

  return person.id;
};

test('a walk-in waits until the day pass is paid, and the pass is good for one visit', async () => {
  const guest = createTestPerson('Walk In');
  const waiting = await startVisit({ guest: toGuest(guest) });
  const guestId = getPersonId(waiting);

  expect(waiting).toMatchObject({
    state: 'waiting',
    method: 'staff',
    name: guest.name,
    email: guest.email,
    contact_number: guest.contactNumber,
    person: { type: 'guest', name: guest.name },
    checked_in_at: null,
    membership: null,
    payment_id: null,
  });
  expect(listIds(await listVisits('waiting'))).toContain(waiting.id);
  expectError(await sendAction(waiting.id, 'check-in'), 409, 'day_pass_needed');

  const paymentId = await sellDayPass({ guest_id: guestId });
  const inside = await settle(waiting.id, 'check-in', { payment_id: paymentId });

  expect(inside).toMatchObject({
    id: waiting.id,
    state: 'checked_in',
    payment_id: paymentId,
    handled_by: { id: await readOwnId('staff') },
  });
  expect(inside.checked_in_at).not.toBeNull();
  expect(listIds(await listVisits('waiting'))).not.toContain(waiting.id);
  expect(listIds(await listVisits('done_today'))).toContain(waiting.id);

  await settle(waiting.id, 'check-out');

  const reused = await send('staff', 'POST', '/visits', { data: { guest: toGuest(guest), payment_id: paymentId } });
  expectError(reused, 409, 'day_pass_used');
});

test('undoing a visit takes it off the lists and frees its day pass', async () => {
  const guest = createTestPerson('Undo Guest');
  const waiting = await startVisit({ guest: toGuest(guest) });
  const guestId = getPersonId(waiting);
  const paymentId = await sellDayPass({ guest_id: guestId });

  const inside = await startVisit({ guest: toGuest(guest), payment_id: paymentId });
  expect(inside).toMatchObject({ id: waiting.id, state: 'checked_in' });

  const undone = await settle(inside.id, 'undo');
  expect(undone).toMatchObject({ id: inside.id, state: 'undone' });
  expect(listIds(await listVisits('done_today'))).not.toContain(inside.id);
  expect((await readHistory(guestId)).total).toBe(0);

  const second = await startVisit({ guest: toGuest(guest), payment_id: paymentId });
  expect(second).toMatchObject({ state: 'checked_in', payment_id: paymentId });
  expect(second.id).not.toBe(inside.id);
});

test('a guest cannot come in with a payment that is not theirs', async () => {
  const buyer = await startVisit({ guest: toGuest(createTestPerson('Pass Buyer')) });
  const other = await startVisit({ guest: toGuest(createTestPerson('Pass Borrower')) });
  const paymentId = await sellDayPass({ guest_id: getPersonId(buyer) });

  for (const wrongId of [paymentId, MISSING_ID]) {
    const refused = await sendAction(other.id, 'check-in', { payment_id: wrongId });

    expectInvalid(refused, 'payment_id');
    expectError(refused, 422, 'day_pass_invalid');
  }

  const listed = (await listVisits('waiting')).find(({ id }) => id === other.id);
  expect(listed).toMatchObject({ state: 'waiting', payment_id: null });
});
