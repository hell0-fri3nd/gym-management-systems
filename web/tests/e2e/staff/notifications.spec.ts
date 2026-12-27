import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { callApi } from '../support/api';

const bellSchema = z.object({
  items: z.array(z.object({ id: z.uuid(), title: z.string(), body: z.string(), read_at: z.string().nullable() })),
  total: z.number(),
  unread_count: z.number(),
});

const readBell = () => callApi('staff', '/notifications?size=50', bellSchema);

test('the bell shows what the API has for the signed-in person', async ({ page }) => {
  const bell = await readBell();

  await page.goto('/dashboard');
  await page
    .getByRole('button', {
      name: bell.unread_count > 0 ? `Notifications, ${bell.unread_count} unread` : 'Notifications',
      exact: true,
    })
    .click();

  const list = page.getByRole('list', { name: 'Notifications' }).getByRole('listitem');

  await expect(page.getByRole('heading', { name: 'Notifications' })).toBeVisible();
  await expect(list).toHaveCount(bell.items.length);

  for (const [position, { title, body }] of bell.items.entries()) {
    await expect(list.nth(position)).toContainText(title);
    await expect(list.nth(position)).toContainText(body);
  }

  if (bell.items.length === 0) await expect(page.getByText('Nothing new')).toBeVisible();
});

test('Mark all as read is offered only for unread ones, and it is saved', async ({ page }) => {
  const { unread_count: unreadCount } = await readBell();

  await page.goto('/dashboard');
  await page.getByRole('button', { name: /^Notifications/ }).click();

  const button = page.getByRole('button', { name: 'Mark all as read' });

  if (unreadCount > 0) await button.click();

  await expect(page.getByRole('button', { name: /^(Mark all as read|Saving…)$/ })).toBeHidden();
  expect((await readBell()).unread_count).toBe(0);

  await page.reload();

  await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeVisible();
});
