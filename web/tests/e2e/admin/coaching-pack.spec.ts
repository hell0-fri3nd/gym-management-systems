import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { getGymToday } from '../../../lib/clock';
import { registerMember } from '../staff/attendance';
import { callApi } from '../support/api';
import { createTestPerson } from '../support/people';

const PACKAGE = 'Test Coaching 10';
const personSchema = z.object({ id: z.uuid(), name: z.string() });
const packPageSchema = z.object({
  items: z.array(
    z.object({
      package_name: z.string(),
      coach_user_id: z.uuid(),
      session_count: z.number(),
      sessions_left: z.number(),
    }),
  ),
});
const paymentPageSchema = z.object({
  items: z.array(z.object({ item_name: z.string(), amount: z.coerce.number(), method: z.string() })),
});

test('a coaching pack is sold to a member, then moved to another coach', async ({ page }) => {
  test.slow();
  const member = await registerMember('Pack');
  const { name, email, contactNumber } = createTestPerson('Second Coach');
  const [coach, otherCoach] = await Promise.all([
    callApi('coach', '/auth/me', personSchema),
    callApi('admin', '/users', personSchema, {
      method: 'POST',
      data: { name, email, contact_number: contactNumber, roles: ['coach'] },
    }),
  ]);
  const readPacks = async () =>
    (await callApi('admin', `/members/${member.id}/coaching-packs`, packPageSchema)).items;

  try {
    await page.goto(`/members/${member.id}`);
    await page.getByRole('button', { name: 'Sell coaching pack' }).click();
    const sale = page.getByRole('dialog', { name: 'Sell a coaching pack' });
    await sale.getByRole('radio', { name: new RegExp(PACKAGE) }).check();
    await sale.getByRole('button', { name: 'Record payment and sell' }).click();
    await expect(sale.getByLabel('Coach', { exact: true })).toHaveAttribute('aria-invalid', 'true');
    expect(await readPacks()).toEqual([]);

    await sale.getByLabel('Coach', { exact: true }).click();
    await page.getByRole('option', { name: new RegExp(`^${coach.name}`) }).click();
    await sale.getByLabel('Amount received').fill('100');
    await sale.getByRole('button', { name: 'Record payment and sell' }).click();
    await expect(sale.getByLabel('Amount received')).toHaveAttribute('aria-invalid', 'true');
    expect(await readPacks()).toEqual([]);

    await sale.getByLabel('Amount received').fill('5000');
    await sale.getByRole('button', { name: 'Record payment and sell' }).click();
    await expect(page.getByText('Coaching pack sold')).toBeVisible();
    expect(await readPacks()).toEqual([
      { package_name: PACKAGE, coach_user_id: coach.id, session_count: 10, sessions_left: 10 },
    ]);
    const payments = await callApi('admin', `/payments?size=100&day=${getGymToday()}&person_id=${member.id}`, paymentPageSchema);
    expect(payments.items).toContainEqual({ item_name: PACKAGE, amount: 4000, method: 'cash' });

    await page.reload();
    const row = page.getByRole('table', { name: 'Coaching packs' }).getByRole('row').filter({ hasText: PACKAGE });
    await expect(row).toContainText('10 of 10 left');
    await row.getByRole('button', { name: `Change coach of ${PACKAGE}` }).click();
    const change = page.getByRole('dialog', { name: `Change the coach of ${PACKAGE}` });
    await change.getByLabel('New coach').click();
    await page.getByRole('option', { name: new RegExp(`^${name}`) }).click();
    await change.getByRole('button', { name: 'Change coach' }).click();
    await expect(page.getByText('Coach changed')).toBeVisible();
    await expect(row).toContainText(name);
    expect(await readPacks()).toMatchObject([{ coach_user_id: otherCoach.id }]);
  } finally {
    await callApi('admin', `/users/${otherCoach.id}`, z.unknown(), { method: 'PATCH', data: { is_active: false } });
  }
});
