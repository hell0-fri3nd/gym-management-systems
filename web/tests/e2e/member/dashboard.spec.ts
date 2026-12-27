import { expect, test } from '@playwright/test';

import { memberDashboardSchema } from '../../../types/dashboard';
import { notificationPageSchema } from '../../../types/notification';
import { expectFigures } from '../figures';
import { callApi } from '../support/api';

test.describe.configure({ timeout: 90_000 });

const readDashboard = () => callApi('member', '/reports/dashboard?view=member', memberDashboardSchema);

const readNotice = async () => (await callApi('member', '/notifications', notificationPageSchema)).renewal_notice;

test('visits and coaching sessions are the ones the API counts', async ({ page }) => {
  await expectFigures(page, {
    path: '/dashboard',
    read: readDashboard,
    expected: ({ visits_this_month: visits, coaching_packs: packs }) => ({
      'Visits this month': String(visits),
      'Coaching sessions':
        packs.length === 0 ? 'None' : `${packs.reduce((sum, pack) => sum + pack.sessions_left, 0)} left`,
    }),
  });

  await expect(page.getByText(/Sample data/)).toHaveCount(0);
});

test('the membership is the saved one', async ({ page }) => {
  const { membership } = await readDashboard();
  await page.goto('/dashboard');
  const main = page.getByRole('main');

  if (!membership) {
    await expect(main.getByText('No membership yet')).toBeVisible();
    return;
  }

  await expect(main.getByText(new RegExp(`^${membership.package_name}, (until|ended) `))).toBeVisible();
});

test('the renewal notice shows only when the API has one, and stays closed', async ({ page }) => {
  const saved = await readNotice();
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { level: 1, name: /^Hi, / })).toBeVisible();
  const notice = page.getByRole('region', { name: 'Renewal notice' });

  if (!saved) {
    await expect(notice).toHaveCount(0);
    return;
  }

  await expect(notice).toContainText(saved.package_name);
  await notice.getByRole('button', { name: 'Close renewal notice' }).click();
  await expect(notice).toBeHidden();
  expect(await readNotice()).toBeNull();

  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: /^Hi, / })).toBeVisible();
  await expect(notice).toHaveCount(0);
});
