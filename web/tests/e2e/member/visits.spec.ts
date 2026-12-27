import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { formatGymTime } from '../../../lib/clock';
import { callApi } from '../support/api';
import { enterGym, leaveGym, readSummary, readVisits } from './visit-records';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

const statusSchema = z.object({
  peak_hours: z.array(z.object({ weekday: z.number(), busiest_hour: z.number().nullable() })),
});

test.describe.configure({ mode: 'serial' });
test.afterEach(leaveGym);

const formatCount = (count: number, word: string) => `${count} ${count === 1 ? word : `${word}s`}`;

test('the page shows the saved visits and their counts', async ({ page }) => {
  await leaveGym();
  await enterGym();
  await page.goto('/visits');

  const { items, total } = await readVisits();
  const summary = await readSummary();
  const rows = page.getByRole('main').getByRole('listitem');
  await expect(page.getByText(formatCount(summary.month_count, 'visit'), { exact: true }).first()).toBeVisible();
  await expect(page.getByText(formatCount(summary.year_count, 'visit'), { exact: true }).first()).toBeVisible();
  await expect(page.getByText(formatCount(summary.longest_weekly_streak, 'week'), { exact: true })).toBeVisible();
  await expect(page.getByText(`Showing 1 to ${items.length} of ${total}.`)).toBeVisible();
  await expect(rows.filter({ hasText: 'No check-out yet' })).toContainText(
    formatGymTime(items[0]?.checked_in_at ?? ''),
  );

  await leaveGym();
  await page.reload();
  await expect(rows.filter({ hasText: 'No check-out yet' })).toHaveCount(0);
});

test('each day shows the peak hours the API gives', async ({ page }) => {
  const { peak_hours: peakHours } = await callApi('member', '/public/gym-status', statusSchema);

  await page.goto('/visits?view=peak');

  for (const [index, day] of DAYS.entries()) {
    const busiest = peakHours.find(({ weekday }) => weekday === index + 1)?.busiest_hour ?? null;

    await page.getByRole('link', { name: day, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`day=${index + 1}`));
    await expect(page.getByRole('link', { name: day, exact: true })).toHaveAttribute('aria-current', 'true');
    await expect(
      busiest === null
        ? page.getByText(new RegExp(`^No (opening|peak) hours for ${day}`))
        : page.getByText(new RegExp(`${day} is busiest at `)).first(),
    ).toBeVisible();
  }
});
