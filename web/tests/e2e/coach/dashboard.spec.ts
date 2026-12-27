import { expect, test } from '@playwright/test';

import { coachDashboardSchema } from '../../../types/dashboard';
import { expectFigures } from '../figures';
import { callApi } from '../support/api';

test.describe.configure({ timeout: 90_000 });

const readDashboard = () => callApi('coach', '/reports/dashboard?view=coach', coachDashboardSchema);

test('the numbers of today are the ones the API counts', async ({ page }) => {
  await expectFigures(page, {
    path: '/dashboard',
    read: readDashboard,
    expected: ({ schedule, active_clients: clients }) => ({
      'Sessions today': String(schedule.sessions_today),
      'Active clients': String(clients),
      'Sessions this week': String(schedule.sessions_this_week),
    }),
  });

  await expect(page.getByText(/Sample data/)).toHaveCount(0);
});

test("today's sessions and the clients are the saved ones", async ({ page }) => {
  await expect(async () => {
    const { schedule, clients } = await readDashboard();
    await page.goto('/dashboard');
    const main = page.getByRole('main');
    const sessions = main.locator('section').filter({ has: page.getByRole('heading', { name: "Today's schedule" }) });
    const left = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Sessions left' }) });

    await expect(sessions.getByRole('listitem')).toHaveCount(schedule.today.length, { timeout: 5_000 });
    await expect(sessions.getByText('Done', { exact: true })).toHaveCount(schedule.sessions_done_today, { timeout: 5_000 });
    await expect(left.getByRole('listitem')).toHaveCount(clients.length, { timeout: 5_000 });

    for (const { name, sessions_left: count, session_count: total } of clients) {
      await expect(left.getByRole('listitem').filter({ hasText: name }).first()).toContainText(
        `${count} of ${total} left`,
        { timeout: 5_000 },
      );
    }
  }).toPass({ timeout: 50_000 });
});

test('the header buttons open the schedule and the clients', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('main').getByRole('link', { name: 'Add session' }).click();
  await expect(page).toHaveURL(/\/schedule/, { timeout: 20_000 });

  await page.goto('/dashboard');
  await page.getByRole('main').getByRole('link', { name: 'My clients' }).click();
  await expect(page).toHaveURL(/\/clients/, { timeout: 20_000 });
  await expect(page.getByRole('heading', { level: 1, name: 'Clients' })).toBeVisible();
});
