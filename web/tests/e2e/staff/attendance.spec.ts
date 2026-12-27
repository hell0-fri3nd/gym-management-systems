import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { getGymToday } from '../../../lib/clock';
import { callApi } from '../support/api';
import { findVisits, registerMember } from './attendance';

test('the attendance page shows a real visit on its day, with its check-out', async ({ page }) => {
  test.slow();
  const member = await registerMember('Visit');
  const today = getGymToday();
  const { id } = await callApi('staff', '/visits', z.object({ id: z.uuid() }), {
    method: 'POST',
    data: { member_user_id: member.id },
  });

  await page.goto('/attendance');
  await page.getByLabel('From').fill(today);
  await page.getByLabel('To', { exact: true }).fill(today);
  await page.getByRole('button', { name: 'Show visits' }).click();
  await expect(page).toHaveURL(new RegExp(`from=${today}`));

  const row = page.getByRole('row').filter({ hasText: member.name });
  await expect(row).toContainText('No check-out yet');
  await expect(row).toContainText('By name');

  await callApi('staff', `/visits/${id}/check-out`, z.unknown(), { method: 'POST' });
  await page.reload();
  await expect(row).toBeVisible();
  await expect(row).not.toContainText('No check-out');
  expect(await findVisits('done_today', member.name)).toMatchObject([{ id, state: 'checked_out' }]);

  await row.getByRole('link', { name: member.name }).click();
  await expect(page).toHaveURL(new RegExp(`/members/${member.id}\\?tab=attendance`));
});

test('the attendance filters refuse days in the wrong order, show an empty day, and clear', async ({ page }) => {
  await page.goto('/attendance?from=2026-12-02&to=2026-12-01');
  await expect(page.getByText('Choose a To day on or after the From day.')).toBeVisible();

  await page.goto('/attendance?from=2001-01-01&to=2001-01-01');
  await expect(page.getByText('No visits on these days')).toBeVisible();

  await page.getByRole('link', { name: 'Clear filters' }).first().click();
  await expect(page).toHaveURL(/\/attendance$/);
  await expect(page.getByRole('table', { name: 'Visits' })).toBeVisible();
});
