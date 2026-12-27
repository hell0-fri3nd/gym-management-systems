import { expect, test } from '@playwright/test';

import { expectStatus, read, send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { getManilaDay, isReminderTime, registerMember, sellMembership } from './members';
import { personSchema, reminderSchema, settingsAnswerSchema } from './schemas';

const REMINDS_PER_HOUR = 5;
const OUTSIDE_HOURS = 'Reminders go out only from 8 AM to 8 PM in Manila.';

const remind = (memberId: string) => send('staff', 'POST', `/members/${memberId}/remind`);
const readSettings = () => read('admin', 'GET', '/reminder-settings', settingsAnswerSchema);

const createFailure = (channel: 'email' | 'text') => ({
  channel,
  is_sent: false,
  failure_reason: `No ${channel} provider is set up`,
});

const getExpectedDeliveries = async () => {
  const settings = await readSettings();

  return [
    ...(settings.is_app_enabled ? [{ channel: 'app', is_sent: true, failure_reason: null }] : []),
    ...(settings.is_email_enabled ? [createFailure('email')] : []),
    ...(settings.is_text_enabled ? [createFailure('text')] : []),
  ];
};

test('reminds a member by every ticked channel and counts each result', async () => {
  test.skip(!isReminderTime(), OUTSIDE_HOURS);

  const expected = await getExpectedDeliveries();
  test.skip(expected.length === 0, 'No channel is ticked in the reminder settings.');

  const memberId = await registerMember();
  const before = await readSettings();
  const { deliveries } = await read('staff', 'POST', `/members/${memberId}/remind`, reminderSchema);
  const after = await readSettings();

  expect(deliveries.toSorted((first, second) => first.channel.localeCompare(second.channel))).toEqual(expected);

  expected.forEach(({ channel, is_sent: isSent }) => {
    const result = isSent ? 'sent' : 'failed';
    const countBefore = before.channels_this_month.find((count) => count.channel === channel)?.[result] ?? 0;
    const countAfter = after.channels_this_month.find((count) => count.channel === channel)?.[result] ?? 0;

    expect(countAfter, `${channel} ${result}`).toBeGreaterThan(countBefore);
  });
});

test('refuses the sixth reminder to the same member within an hour', async () => {
  test.skip(!isReminderTime(), OUTSIDE_HOURS);
  test.skip((await getExpectedDeliveries()).length === 0, 'No channel is ticked in the reminder settings.');

  const memberId = await registerMember();

  for (let count = 0; count < REMINDS_PER_HOUR; count += 1) expectStatus(await remind(memberId), 200);

  expectError(await remind(memberId), 429, 'rate_limited');
});

test('sends nothing before 8 AM or after 8 PM', async () => {
  test.skip(isReminderTime(), 'It is between 8 AM and 8 PM in Manila now.');

  expectError(await remind(await registerMember()), 409, 'outside_reminder_hours');
});

test('refuses a member who already renewed', async () => {
  const memberId = await registerMember();
  await sellMembership(memberId);

  expectError(await remind(memberId), 409, 'already_renewed');
});

test('refuses a member whose membership has not started', async () => {
  const memberId = await registerMember(getManilaDay(10));

  expectError(await remind(memberId), 409, 'no_membership');
});

test('refuses a member whose account is turned off', async () => {
  const memberId = await registerMember();

  expectStatus(await send('admin', 'PATCH', `/users/${memberId}`, { data: { is_active: false } }), 200);
  expectError(await remind(memberId), 409, 'account_turned_off');
});

test('reminds only members', async () => {
  const { id } = await read('staff', 'GET', '/auth/me', personSchema);

  expectError(await remind(id), 404, 'member_not_found');
  expectError(await remind(MISSING_ID), 404, 'member_not_found');
  expectInvalid(await remind('not-an-id'), 'member_id');
});
