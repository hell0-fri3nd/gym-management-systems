import { expect, test } from '@playwright/test';

import { formatPeso } from '../../../lib/format';
import { staffDashboardSchema } from '../../../types/dashboard';
import { expectFigures } from '../figures';
import { callApi } from '../support/api';

test.describe.configure({ timeout: 90_000 });

const readDashboard = () => callApi('staff', '/reports/dashboard?view=staff', staffDashboardSchema);

test('the numbers of today are the ones the API counts', async ({ page }) => {
  await expectFigures(page, {
    path: '/dashboard',
    read: readDashboard,
    expected: (dashboard) => ({
      'Checked in today': String(dashboard.checked_in_today),
      'Active members': String(dashboard.running_members),
      'Due for renewal': String(dashboard.expiring_members + dashboard.expired_members),
      'Your payments today': formatPeso(dashboard.sales.total),
    }),
  });

  await expect(page.getByText(/Sample data/)).toHaveCount(0);
});

test('Due for renewal lists the members the API names, each with Renew', async ({ page }) => {
  await expect(async () => {
    const { renewals } = await readDashboard();
    await page.goto('/dashboard');

    if (renewals.length === 0) {
      await expect(page.getByText('Nobody is due for renewal')).toBeVisible({ timeout: 5_000 });
      return;
    }

    for (const { member_id: id, name } of renewals) {
      const renew = page.getByRole('link', { name: `Renew ${name}`, exact: true }).first();
      await expect(renew).toHaveAttribute('href', `/members/${id}/renew`, { timeout: 5_000 });
    }
  }).toPass({ timeout: 50_000 });
});

test('the header buttons open check-in and registration', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('main').getByRole('link', { name: 'Check in member' }).click();
  await expect(page).toHaveURL(/\/check-in/, { timeout: 20_000 });

  await page.goto('/dashboard');
  await page.getByRole('main').getByRole('link', { name: 'Register member' }).click();
  await expect(page).toHaveURL(/\/members\/new/, { timeout: 20_000 });
});

test('staff cannot download a report', async ({ page }) => {
  await page.goto('/dashboard');
  const response = await page.request.get('/reports/download?tab=sales&period=month', { maxRedirects: 0 });

  expect(response.status()).toBe(403);
});
