import { readFile } from 'node:fs/promises';

import { expect, test } from '@playwright/test';

import { formatPeso } from '../../../lib/format';
import { adminDashboardSchema } from '../../../types/dashboard';
import { expectFigures, parseCsv } from '../figures';
import { callApi } from '../support/api';

test.describe.configure({ timeout: 90_000 });

const readDashboard = () => callApi('admin', '/reports/dashboard?view=admin', adminDashboardSchema);

test('the numbers of the month are the ones the API counts', async ({ page }) => {
  await expectFigures(page, {
    path: '/dashboard',
    read: readDashboard,
    expected: (dashboard) => ({
      'Sales this month': formatPeso(dashboard.sales_total),
      'Active members': String(dashboard.running_members),
      'New members': String(dashboard.new_members),
      'Renewed on time':
        dashboard.renewed_on_time_percent === null ? 'None yet' : `${dashboard.renewed_on_time_percent}%`,
    }),
  });

  await expect(page.getByText(/Sample data/)).toHaveCount(0);
});

test('packages sold, weeks and staff accounts are the saved ones', async ({ page }) => {
  await expect(async () => {
    const { package_sales: packages, weekly_sales: weeks, staff_accounts: accounts } = await readDashboard();
    await page.goto('/dashboard');
    const main = page.getByRole('main');
    const names = [...packages, ...accounts].map(({ name }) => name);
    const weekList = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Sales by week' }) });

    await expect(weekList.getByRole('listitem')).toHaveCount(weeks.length, { timeout: 5_000 });
    await expect(main.getByText('No sales yet this month')).toHaveCount(packages.length === 0 ? 1 : 0);

    for (const name of names) {
      await expect(main.getByText(name, { exact: true }).first()).toBeVisible({ timeout: 5_000 });
    }
  }).toPass({ timeout: 50_000 });
});

test('Download report saves every payment of the month', async ({ page }) => {
  await page.goto('/dashboard');
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download report' }).click();
  const file = await waiting;
  const { starts_on: startsOn } = await readDashboard();

  expect(file.suggestedFilename()).toBe(`gym-sales-${startsOn.slice(0, 7)}.csv`);
  await expect(page.getByText('Report downloaded')).toBeVisible();

  const [header, ...rows] = parseCsv(await readFile(await file.path(), 'utf8'));
  expect(header).toContain('Received by');
  rows.forEach(([date]) => expect(date?.slice(0, 7)).toBe(startsOn.slice(0, 7)));
});

test('the links open the page they name', async ({ page }) => {
  const links = [
    { name: 'Review cancelled payments', url: /\/payments$/ },
    { name: 'View memberships due for renewal', url: /\/members\?status=expiring$/ },
    { name: 'Packages and prices', url: /\/packages$/ },
    { name: 'Manage', url: /\/staff-accounts$/ },
  ];

  for (const { name, url } of links) {
    await page.goto('/dashboard');
    await page.getByRole('main').getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(url, { timeout: 20_000 });
  }
});
