import { test } from '@playwright/test';

import { createTestPerson } from '../../e2e/support/people';
import { send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { readOwnId, registerMember, toGuest } from './people';

const GUEST = toGuest(createTestPerson('Refused Guest'));

const INVALID = [
  { title: 'nobody named', field: '', data: {} },
  { title: 'a member and a guest at once', field: '', data: { member_user_id: MISSING_ID, guest: GUEST } },
  { title: 'a member id that is not an id', field: 'member_user_id', data: { member_user_id: 'someone' } },
  { title: 'a guest without an email', field: 'guest.email', data: { guest: { ...GUEST, email: undefined } } },
  { title: 'a guest with a wrong email', field: 'guest.email', data: { guest: { ...GUEST, email: 'nobody' } } },
  { title: 'a guest with a blank name', field: 'guest.name', data: { guest: { ...GUEST, name: '  ' } } },
  {
    title: 'a guest with a 10-digit number',
    field: 'guest.contact_number',
    data: { guest: { ...GUEST, contact_number: '0912345678' } },
  },
  {
    title: 'a guest without consent',
    field: 'guest.has_consented',
    data: { guest: { ...GUEST, has_consented: false } },
  },
] as const;

INVALID.forEach(({ title, field, data }) => {
  test(`a check-in with ${title} is refused`, async () => {
    expectInvalid(await send('staff', 'POST', '/visits', { data }), field);
  });
});

test('only a member can be checked in by id', async () => {
  for (const id of [MISSING_ID, await readOwnId('staff')]) {
    const refused = await send('staff', 'POST', '/visits', { data: { member_user_id: id } });

    expectError(refused, 404, 'member_not_found');
  }
});

test('a walk-in cannot use the email or the number of a member', async () => {
  const member = await registerMember('Email Owner');
  const guest = toGuest(createTestPerson('Email Borrower'));

  const withEmail = await send('staff', 'POST', '/visits', { data: { guest: { ...guest, email: member.email } } });
  expectError(withEmail, 409, 'email_is_a_members');

  const withNumber = await send('staff', 'POST', '/visits', {
    data: { guest: { ...guest, contact_number: member.contactNumber } },
  });
  expectError(withNumber, 409, 'contact_number_taken');
});
