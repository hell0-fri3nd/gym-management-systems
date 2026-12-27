import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { callApi } from '../support/api';

const settingsSchema = z.object({
  is_enabled: z.boolean(),
  is_7_days_before_enabled: z.boolean(),
  is_3_days_before_enabled: z.boolean(),
  is_end_day_enabled: z.boolean(),
  is_3_days_after_enabled: z.boolean(),
  is_app_enabled: z.boolean(),
  is_text_enabled: z.boolean(),
  is_email_enabled: z.boolean(),
  send_time: z.string(),
  message: z.string(),
});

const statsSchema = z.object({
  channels_this_month: z.array(z.object({ channel: z.string(), sent: z.number(), failed: z.number() })),
});

const PATH = '/reminder-settings';
const TIMINGS = [
  '7 days before it ends',
  '3 days before it ends',
  'On the day it ends',
  '3 days after it ended',
] as const;

test.describe.configure({ mode: 'serial' });

test('shows the saved settings and the real sent and failed counts', async ({ page }) => {
  const settings = await callApi('admin', PATH, settingsSchema);
  const { channels_this_month: channels } = await callApi('admin', PATH, statsSchema);
  const failedCount = channels.reduce((total, { failed }) => total + failed, 0);

  await page.goto('/settings/reminders');

  await expect(page.getByLabel('Send renewal reminders')).toBeChecked({ checked: settings.is_enabled });
  await expect(page.getByLabel(TIMINGS[0])).toBeChecked({ checked: settings.is_7_days_before_enabled });
  await expect(page.getByLabel(TIMINGS[1])).toBeChecked({ checked: settings.is_3_days_before_enabled });
  await expect(page.getByLabel(TIMINGS[2])).toBeChecked({ checked: settings.is_end_day_enabled });
  await expect(page.getByLabel(TIMINGS[3])).toBeChecked({ checked: settings.is_3_days_after_enabled });
  await expect(page.getByLabel('In the app')).toBeChecked({ checked: settings.is_app_enabled });
  await expect(page.getByLabel('Text message')).toBeChecked({ checked: settings.is_text_enabled });
  await expect(page.getByLabel('Email')).toBeChecked({ checked: settings.is_email_enabled });
  await expect(page.getByLabel('Send at')).toHaveValue(settings.send_time.slice(0, 5));
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue(settings.message);

  for (const { channel, sent } of channels) {
    const words = { app: 'in the app', push: 'phone alert', text: 'text', email: 'email' }[channel];

    await expect(page.getByRole('definition').filter({ hasText: 'in the app' })).toContainText(`${sent} ${words}`);
  }

  await expect(page.getByText('Could not send').locator('..').getByRole('definition')).toHaveText(String(failedCount));
});

test('saves a change and keeps it after a reload', async ({ page }) => {
  const original = await callApi('admin', PATH, settingsSchema);
  const message = `Hi [first name], test ${Date.now()}: your [package] ends on [end date].`;

  try {
    await page.goto('/settings/reminders');
    await page.getByLabel(TIMINGS[2]).setChecked(!original.is_end_day_enabled);
    await page.getByLabel('Send at').fill('11:30');
    await page.getByLabel('Message', { exact: true }).fill(message);
    await expect(page.getByText(/^Hi \S+, test \d+: your Monthly ends on \w+, \w{3} \d+\.$/)).toBeVisible();
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Reminder settings saved')).toBeVisible();

    await page.reload();

    await expect(page.getByLabel(TIMINGS[2])).toBeChecked({ checked: !original.is_end_day_enabled });
    await expect(page.getByLabel('Send at')).toHaveValue('11:30');
    await expect(page.getByLabel('Message', { exact: true })).toHaveValue(message);

    const saved = await callApi('admin', PATH, settingsSchema);

    expect(saved).toEqual({
      ...original,
      is_end_day_enabled: !original.is_end_day_enabled,
      send_time: '11:30:00',
      message,
    });
  } finally {
    await callApi('admin', PATH, settingsSchema, { method: 'PUT', data: original });
  }
});

test('refuses unknown words in brackets, a late time and no days, and saves nothing', async ({ page }) => {
  const original = await callApi('admin', PATH, settingsSchema);

  await page.goto('/settings/reminders');
  await page.getByLabel('Send renewal reminders').setChecked(true);

  for (const timing of TIMINGS) await page.getByLabel(timing).setChecked(false);

  await page.getByLabel('Send at').fill('21:00');
  await page.getByLabel('Message', { exact: true }).fill('Hi [nickname]');
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByText('Pick at least one day.')).toBeVisible();
  await expect(page.getByText('Pick a time from 8 AM to 8 PM.')).toBeVisible();
  await expect(page.getByText('Only [first name], [package], [end date] can be filled in.')).toBeVisible();
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('Hi [nickname]');
  await expect(page.getByText('Reminder settings saved')).toBeHidden();
  expect(await callApi('admin', PATH, settingsSchema)).toEqual(original);
});

test('says plainly that the test text was not sent while there is no text provider', async ({ page }) => {
  await page.goto('/settings/reminders');
  await page.getByRole('button', { name: 'Send a test to my number' }).click();

  const refused = page.getByText('You can send 5 tests in an hour.');
  await expect(page.getByText('No text was sent').or(refused)).toBeVisible();
  test.skip(await refused.isVisible(), 'The Admin already sent 5 test reminders in the last hour.');

  await expect(page.getByText('No text was sent')).toBeVisible();
  await expect(page.getByText('No text provider is set up')).toBeVisible();
  await expect(page.getByText('Test sent to your number')).toBeHidden();
});
