import { expect, test } from '@playwright/test';

import { createTestPerson } from '../../e2e/support/people';
import { expectStatus, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { readGymQr } from './gym-qr';
import { registerMember, toGuest } from './people';
import { findOnlyVisitOf, readPhone, sendCode, sendFormAtGym } from './phone';
import { sentFormSchema } from './schemas';
import { sendAction, settle, undoOpenVisits } from './visits';

const FORM = toGuest(createTestPerson('Invalid Form'));

const INVALID = [
  { title: 'no email', field: 'email', data: { ...FORM, email: undefined } },
  { title: 'a wrong email', field: 'email', data: { ...FORM, email: 'nobody' } },
  { title: 'a blank name', field: 'name', data: { ...FORM, name: '   ' } },
  { title: 'a 10-digit number', field: 'contact_number', data: { ...FORM, contact_number: '0912345678' } },
  { title: 'no consent', field: 'has_consented', data: { ...FORM, has_consented: false } },
  { title: 'a membership claim', field: 'member_user_id', data: { ...FORM, member_user_id: 'me' } },
] as const;

test.afterEach(undoOpenVisits);

INVALID.forEach(({ title, field, data }) => {
  test(`a form with ${title} is refused`, async () => {
    expectInvalid(await send('nobody', 'POST', '/public/visits', { data }), field);
  });
});

test('a member with the right name goes straight in, once per email', async () => {
  const member = await registerMember('Form Member');
  const typedName = member.name.toUpperCase().replace(' ', '  ');
  const form = { ...toGuest(member), name: typedName, email: member.email.toUpperCase(), qr_code: (await readGymQr()).code };

  const answer = await send('nobody', 'POST', '/public/visits', { data: form });
  expectStatus(answer, 201);
  expect(answer.headers.location).toBe('/api/v1/public/visits/current');

  const { visit_code: code, ...sent } = sentFormSchema.parse(answer.body);
  expect(sent).toMatchObject({ state: 'checked_in', name: typedName, checked_out_at: null });
  expect(await readPhone(code)).toEqual(sent);

  const seen = await findOnlyVisitOf(member.email);
  expect(seen).toMatchObject({
    state: 'checked_in',
    method: 'qr_form',
    person: { type: 'member', id: member.id, name: member.name },
    handled_by: null,
  });

  const second = await sendFormAtGym(toGuest(member));
  expect(second).toMatchObject({ state: 'waiting', checked_in_at: null });
  expect(second.visit_code).not.toBe(code);
  expect((await findOnlyVisitOf(member.email)).id).toBe(seen.id);
});

test('a name that does not match waits, and only Staff learn whose email it is', async () => {
  const member = await registerMember('Real Owner');
  const { visit_code: code, ...sent } = await sendFormAtGym({ ...toGuest(member), name: 'Somebody Else' });

  expect(sent).toMatchObject({ state: 'waiting', name: 'Somebody Else', checked_in_at: null });

  const seen = await findOnlyVisitOf(member.email);
  const owner = { type: 'member', id: member.id, name: member.name };
  expect(seen).toMatchObject({ state: 'waiting', person: null, email_owner: owner, number_owner: owner });
  expectError(await sendAction(seen.id, 'check-in'), 409, 'person_not_confirmed');

  const inside = await settle(seen.id, 'check-in', { member_user_id: member.id });
  expect(inside).toMatchObject({ state: 'checked_in', person: owner, email_owner: null, number_owner: null });
  expect((await readPhone(code)).state).toBe('checked_in');
});

test('a member with no running membership waits, and the phone is not told why', async () => {
  const member = await registerMember('Unpaid Member', { startsInDays: 3 });
  const sent = await sendFormAtGym(toGuest(member));

  expect(sent).toMatchObject({ state: 'waiting', name: member.name, checked_in_at: null });

  const seen = await findOnlyVisitOf(member.email);
  expect(seen).toMatchObject({ state: 'waiting', person: { type: 'member', id: member.id } });
  expectError(await sendAction(seen.id, 'check-in'), 409, 'membership_ended');
});

test('a number saved for someone else waits for Staff', async () => {
  const member = await registerMember('Number Owner');
  const guest = createTestPerson('Number Borrower');
  const sent = await sendFormAtGym({ ...toGuest(guest), contact_number: member.contactNumber });

  expect(sent).toMatchObject({ state: 'waiting', name: guest.name, checked_in_at: null });

  const seen = await findOnlyVisitOf(guest.email);
  expect(seen).toMatchObject({
    state: 'waiting',
    person: null,
    email_owner: { type: 'guest', name: guest.name },
    number_owner: { type: 'member', id: member.id, name: member.name },
  });

  await settle(seen.id, 'undo');
  expectError(await sendCode({ method: 'GET', path: '/public/visits/current' }, sent.visit_code), 404, 'visit_ended');
});
