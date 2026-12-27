import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { callApi } from '../support/api';

const bellSchema = z.object({
  items: z.array(z.object({ id: z.uuid(), title: z.string(), body: z.string(), read_at: z.string().nullable() })),
  unread_count: z.number(),
});

const readBell = () => callApi('member', '/notifications?size=50', bellSchema);

test('a member sees their own notifications and marks them all as read', async ({ page }) => {
  test.slow();

  const bell = await readBell();

  expect(bell.items.length, 'The member account needs a notification. Move or cancel one of its sessions.').toBeGreaterThan(0);

  await page.goto('/dashboard');
  await page.getByRole('button', { name: /^Notifications/ }).click();

  const list = page.getByRole('list', { name: 'Notifications' });

  for (const { title, body } of bell.items) {
    await expect(list.getByRole('listitem').filter({ hasText: title }).filter({ hasText: body }).first()).toBeVisible();
  }

  const button = page.getByRole('button', { name: 'Mark all as read' });

  if (bell.unread_count > 0) {
    await expect(list.getByText('Unread').first()).toBeAttached();
  }

  await expect(async () => {
    if (await button.isVisible()) await button.click({ timeout: 1_000 });

    await expect(page.getByRole('button', { name: /^(Mark all as read|Saving…)$/ })).toBeHidden({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 });

  const seen = new Set(bell.items.map(({ id }) => id));
  const after = (await readBell()).items.filter(({ id }) => seen.has(id));

  expect(after.every(({ read_at: readAt }) => readAt !== null)).toBe(true);
});
