import { expect, test } from '@playwright/test';

import { read, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import {
  CHANNELS,
  personSchema,
  type ReminderSettings,
  sampleSchema,
  settingsAnswerSchema,
  settingsSchema,
} from './schemas';

const PATH = '/reminder-settings';

const readSettings = () => read('admin', 'GET', PATH, settingsSchema);

const save = (data: ReminderSettings) => read('admin', 'PUT', PATH, settingsAnswerSchema, { data });

const formatDay = (daysAhead: number): string =>
  new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila',
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date(Date.now() + daysAhead * 86_400_000));

const fillMessage = (message: string, firstName: string, endDate: string): string =>
  message
    .replaceAll('[first name]', () => firstName)
    .replaceAll('[package]', () => 'Monthly')
    .replaceAll('[end date]', () => endDate);

test('reads the settings and the counts of this month for every channel', async () => {
  const settings = await read('admin', 'GET', PATH, settingsAnswerSchema);
  const failed = settings.channels_this_month.reduce((sum, channel) => sum + channel.failed, 0);
  const reasons = settings.failure_reasons_this_month.reduce((sum, { count }) => sum + count, 0);

  expect(settings.channels_this_month.map(({ channel }) => channel)).toEqual(CHANNELS);
  expect(reasons).toBe(failed);
});

test('saves the settings, trims the message and accepts 8 AM and 8 PM', async () => {
  const original = await readSettings();
  const message = `Hi [first name], API test ${Date.now()}: your [package] ends on [end date].`;
  const changed = { ...original, is_7_days_before_enabled: !original.is_7_days_before_enabled, message };

  try {
    const saved = await save({ ...changed, message: `  ${message}  `, send_time: '08:00' });

    expect(saved).toMatchObject({ ...changed, send_time: '08:00:00' });
    expect(await readSettings()).toEqual({ ...changed, send_time: '08:00:00' });

    await save({ ...changed, send_time: '20:00:00' });
    expect((await readSettings()).send_time).toBe('20:00:00');
  } finally {
    await save(original);
  }

  expect(await readSettings()).toEqual(original);
});

test('refuses wrong times and messages, and saves nothing', async () => {
  const original = await readSettings();
  const refused = [
    [{ send_time: '07:59' }, 'send_time'],
    [{ send_time: '20:01' }, 'send_time'],
    [{ send_time: '10:00:00+08:00' }, 'send_time'],
    [{ send_time: 'noon' }, 'send_time'],
    [{ message: '' }, 'message'],
    [{ message: '   ' }, 'message'],
    [{ message: 'Hi [nickname]' }, 'message'],
    [{ message: 'a'.repeat(641) }, 'message'],
    [{ is_enabled: null }, 'is_enabled'],
    [{ channels_this_month: [] }, 'channels_this_month'],
  ] as const;

  for (const [change, field] of refused) {
    expectInvalid(await send('admin', 'PUT', PATH, { data: { ...original, ...change } }), field);
  }

  expect(await readSettings()).toEqual(original);
});

test('refuses settings that are not sent whole', async () => {
  const original = await readSettings();
  const answer = await send('admin', 'PUT', PATH, { data: { is_enabled: original.is_enabled } });

  expectInvalid(answer, 'send_time');
  expectInvalid(answer, 'message');
  expect(await readSettings()).toEqual(original);
});

test('a test reminder fills in the saved message and says why no text went out', async () => {
  const { message } = await readSettings();
  const { name } = await read('admin', 'GET', '/auth/me', personSchema);
  const answer = await send('admin', 'POST', `${PATH}/test`);

  if (answer.status === 429) {
    expectError(answer, 429, 'rate_limited');
    test.skip(true, 'The Admin already sent 5 test reminders in the last hour.');
  }

  expect(answer.status, answer.text).toBe(200);
  expect(sampleSchema.parse(answer.body)).toEqual({
    message: fillMessage(message, name.trim().split(/\s+/).at(0) ?? name, formatDay(7)),
    is_sent: false,
    failure_reason: 'No text provider is set up',
  });
});
