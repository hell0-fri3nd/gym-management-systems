import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { callApi } from '../support/api';

const PAGE_SIZE = 10;
const NAVIGATION = { timeout: 15_000 };

const memberPageSchema = z.object({
  items: z.array(z.object({ name: z.string(), account_number: z.string() })),
  total: z.number(),
});

test('a search with no result offers Clear filters', async ({ page }) => {
  await page.goto('/members');
  await page.getByLabel('Search', { exact: true }).fill('nobody has this name');
  await page.getByLabel('Search', { exact: true }).press('Enter');

  await expect(page.getByText('No members match')).toBeVisible();

  await page.getByRole('link', { name: 'Clear filters' }).click();

  await expect(page).toHaveURL(/\/members$/);
  await expect(page.getByText('No members match')).toBeHidden();
});

test('a member is found by account number, contact number and name', async ({ page }) => {
  test.slow();

  const {
    items: [member],
  } = await callApi(
    'staff',
    '/members?size=1&sort=account_number',
    memberPageSchema.extend({
      items: z.array(z.object({ name: z.string(), account_number: z.string(), contact_number: z.string() })).min(1),
    }),
  );

  for (const search of [member?.account_number, member?.contact_number, member?.name]) {
    await page.goto('/members');
    await page.getByLabel('Search', { exact: true }).fill(search ?? '');
    await page.getByLabel('Search', { exact: true }).press('Enter');

    await expect(page).toHaveURL(/q=/, NAVIGATION);
    await expect(page.getByRole('row').filter({ hasText: member?.account_number })).toContainText(member?.name ?? '');
  }
});

test('each status tab lists only the members the API has in it', async ({ page }) => {
  test.slow();

  for (const status of ['Active', 'Expiring', 'Expired']) {
    await page.goto('/members');
    await page
      .getByRole('navigation', { name: 'Membership status' })
      .getByRole('link', { name: new RegExp(`^${status} \\d`) })
      .click();
    await expect(page).toHaveURL(new RegExp(`status=${status.toLowerCase()}`), NAVIGATION);

    const { items } = await callApi(
      'staff',
      `/members?status=${status.toLowerCase()}&size=${PAGE_SIZE}`,
      memberPageSchema,
    );
    const first = items.at(0);

    if (first) await expect(page.getByRole('row').filter({ hasText: first.account_number })).toBeVisible();
    else await expect(page.getByText('No members match')).toBeVisible();
  }
});

test('pages move through the members, and a page past the end shows the last one', async ({ page }) => {
  const { total } = await callApi('staff', '/members?size=1', memberPageSchema);
  const pages = page.getByRole('navigation', { name: 'Pages' });

  await page.goto('/members');
  await expect(pages.getByRole('button', { name: 'Previous' })).toBeDisabled();

  if (total > PAGE_SIZE) {
    await pages.getByRole('link', { name: 'Next' }).click();
    await expect(pages).toContainText(`Showing ${PAGE_SIZE + 1} to`, NAVIGATION);
    await pages.getByRole('link', { name: 'Previous' }).click();
    await expect(pages).toContainText('Showing 1 to', NAVIGATION);
  } else {
    await expect(pages.getByRole('button', { name: 'Next' })).toBeDisabled();
  }

  await page.goto('/members?page=9999');
  await expect(pages.getByRole('button', { name: 'Next' })).toBeDisabled();
  await expect(page.getByRole('table', { name: 'Members' })).toBeVisible();
});

test('a member who does not exist is not found', async ({ page }) => {
  for (const id of ['maria-santos', '00000000-0000-4000-8000-000000000000']) {
    await page.goto(`/members/${id}`);

    await expect(page.getByRole('button', { name: 'Edit details' })).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/not|find|exist/i);
  }
});
