import { expect, type Page, test } from '@playwright/test';
import { z } from 'zod';

import { callApi } from '../support/api';
import { getAccount } from '../support/env';
import { canTryWrongPassword } from '../support/wrong-password';

const connectionSchema = z.object({
  page_id: z.string(),
  page_name: z.string(),
  is_connected: z.boolean(),
  is_enabled: z.boolean(),
  can_answer_how_busy: z.boolean(),
  first_message: z.string(),
  last_tested_at: z.string().nullable(),
});

type Connection = z.infer<typeof connectionSchema>;

const PATH = '/messenger/connection';
const NEUTRAL_FIRST_MESSAGE =
  'Hi! This is the gym’s auto-reply. Ask me about prices, opening hours or how busy it is. Type "staff" anytime to talk to a person.';
const FAKE_PAGE = { id: '000000000000001', name: 'Test Page Only', reference: 'test/not-a-real-token' } as const;

const readConnection = async (): Promise<Connection | null> => {
  try {
    return await callApi('admin', PATH, connectionSchema);
  } catch (error) {
    if (error instanceof Error && error.message.includes('messenger_not_connected')) return null;
    throw error;
  }
};

const expectOverview = async (page: Page, { page_name, page_id, is_enabled }: Connection) => {
  await expect(page.getByText(page_name, { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('switch')).toBeChecked({ checked: is_enabled });
  await page.getByText('Technical details').click();
  await expect(page.getByText(page_id, { exact: true })).toBeVisible();
};

const connectFakePage = async (page: Page) => {
  await page.getByLabel('Page ID').fill('not a number');
  await page.getByLabel('Page name').fill(FAKE_PAGE.name);
  await page.getByLabel('Where the Page token is kept').fill('EAABtoken');
  await page.getByRole('button', { name: 'Connect Page' }).click();
  await expect(page.getByText('Enter the Page ID. It has numbers only.')).toBeVisible();
  await expect(page.getByText(/Never the token itself\.$/)).toBeVisible();

  await page.getByLabel('Page ID').fill(FAKE_PAGE.id);
  await page.getByLabel('Where the Page token is kept').fill(FAKE_PAGE.reference);
  await page.getByRole('button', { name: 'Connect Page' }).click();
  await expect(page.getByRole('heading', { name: 'What can the bot answer?' })).toBeVisible({ timeout: 15_000 });
};

const setUpAnswers = async (page: Page) => {
  await page.getByLabel('How busy the gym is').setChecked(false);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'When should staff take over?' })).toBeVisible();

  const firstMessage = page.getByLabel('First message');
  const saved = await firstMessage.inputValue();

  await firstMessage.fill('Hi, I am a person.');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(/^Say it is an auto-reply/)).toBeVisible();
  await firstMessage.fill(saved);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Try it before you turn it on' })).toBeVisible();
};

const testAndTurnOn = async (page: Page) => {
  const log = page.getByRole('log', { name: 'Test conversation' });

  await page.getByRole('button', { name: 'Turn on the bot' }).click();
  await expect(page.getByText('Test the bot first, then turn it on.')).toBeVisible();

  await page.getByRole('button', { name: 'How to sign up' }).click();
  await expect(log.getByText(/^Automatic reply: Sign up and pay at the front desk/)).toBeVisible();
  await page.getByRole('button', { name: 'How busy it is' }).click();
  await expect(log.getByText('Handed to staff')).toBeVisible();

  await page.getByRole('button', { name: 'Turn on the bot' }).click();
  await expect(page.getByText('The bot is on')).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Bot is on' })).toBeChecked();
};

const editAnswers = async (page: Page) => {
  await page.getByRole('button', { name: 'Edit What it answers' }).click();
  await page.getByLabel('How busy the gym is').setChecked(true);
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Bot settings saved')).toBeVisible();
};

const disconnect = async (page: Page) => {
  await page.getByRole('button', { name: 'Disconnect Page' }).click();
  const dialog = page.getByRole('alertdialog');

  if (await canTryWrongPassword('admin')) {
    await dialog.getByLabel('Your password').fill('wrong-password-for-test');
    await dialog.getByRole('button', { name: 'Disconnect', exact: true }).click();
    await expect(dialog.getByText('This password is not right.')).toBeVisible();
    expect((await readConnection())?.is_connected).toBe(true);
  }

  await dialog.getByLabel('Your password').fill(getAccount('admin').password);
  await dialog.getByRole('button', { name: 'Disconnect', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Connect the gym’s Facebook Page' })).toBeVisible();
};

test('connects, tests, turns on, turns off and disconnects a Page', async ({ page }) => {
  test.slow();

  const before = await readConnection();

  await page.goto('/settings/messenger');

  if (before?.is_connected) {
    await expectOverview(page, before);
    return;
  }

  try {
    await connectFakePage(page);
    expect(await readConnection()).toMatchObject({
      page_id: FAKE_PAGE.id,
      page_name: FAKE_PAGE.name,
      is_connected: true,
      is_enabled: false,
      last_tested_at: null,
    });

    await setUpAnswers(page);
    expect((await readConnection())?.can_answer_how_busy).toBe(false);
    await testAndTurnOn(page);
    expect((await readConnection())?.is_enabled).toBe(true);
    await editAnswers(page);

    await page.reload();

    const saved = await readConnection();

    expect(saved).toMatchObject({ is_enabled: true, can_answer_how_busy: true });
    if (saved) await expectOverview(page, saved);

    await page.getByRole('switch').click();
    await expect(page.getByRole('switch', { name: 'Bot is off' })).not.toBeChecked();
    expect((await readConnection())?.is_enabled).toBe(false);

    await disconnect(page);
    expect(await readConnection()).toMatchObject({ is_connected: false, is_enabled: false });
  } finally {
    const after = await readConnection();

    if (after?.is_connected && after.page_id === FAKE_PAGE.id) {
      await callApi('admin', PATH, z.null(), {
        method: 'DELETE',
        data: { password: getAccount('admin').password },
      });
    }

    if (after) {
      const isRealPage = before !== null && before.page_id !== FAKE_PAGE.id;
      const { first_message, can_answer_how_busy } = isRealPage
        ? before
        : { first_message: NEUTRAL_FIRST_MESSAGE, can_answer_how_busy: true };

      await callApi('admin', PATH, connectionSchema, { method: 'PATCH', data: { first_message, can_answer_how_busy } });
    }
  }
});
