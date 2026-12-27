import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { callApi } from '../support/api';
import { addDays, cancelLeftover, closeTime, createOnce, getPerson, openTime, reserve, toMoment } from './coaching';

const clientPageSchema = z.object({
  items: z.array(z.object({ member_user_id: z.uuid(), name: z.string(), sessions_left: z.number() })),
  total: z.number(),
});

test('a coach sees their real clients and one client’s sessions', async ({ page }) => {
  const member = await getPerson('member');
  const { items, total } = await callApi('coach', '/coaches/me/clients?size=100', clientPageSchema);
  const client = items.find(({ member_user_id: id }) => id === member.id);

  if (!client) throw new Error('The sample member is not a client of the sample coach. Run --project=data first.');

  const day = addDays(3);
  const startsAt = toMoment(day, '06:00');
  const time = createOnce(day, '06:00', '07:00');
  await cancelLeftover(startsAt);
  await openTime(time);

  try {
    await reserve(startsAt);

    await page.goto('/clients');
    await expect(page.getByText(`${total} ${total === 1 ? 'client' : 'clients'}.`)).toBeVisible();
    await page.goto(`/clients?client=${client.member_user_id}`);
    await expect(page.getByRole('heading', { name: client.name })).toBeVisible();
    await expect(page.getByText('Sessions with you')).toBeVisible();
    await expect(page.getByText('Test session').first()).toBeVisible();

    await page.getByRole('link', { name: 'Clients' }).first().click();
    await expect(page.getByRole('list', { name: 'Your clients, with sessions left' }).getByRole('link').first()).toBeVisible();
  } finally {
    await cancelLeftover(startsAt);
    await closeTime(time);
  }
});

test('someone who is not a client is not shown', async ({ page }) => {
  await page.goto('/clients?client=00000000-0000-4000-8000-000000000000');
  await expect(page.getByText('Not one of your clients')).toBeVisible();
  await page.getByRole('link', { name: 'See your clients' }).click();
  await expect(page).toHaveURL(/\/clients$/);
});
