import { expect, type Page, test } from '@playwright/test';
import { z } from 'zod';

import { getGymToday } from '../../../lib/clock';
import { formatLongDate, formatPeso } from '../../../lib/format';
import { callApi } from '../support/api';
import { getAccount } from '../support/env';
import { createTestPerson } from '../support/people';
import { canTryWrongPassword } from '../support/wrong-password';
import { registerMember } from './attendance';

const PAGE_SIZE = 8;
const REASON = 'Entered twice by the test';

const packagePageSchema = z.object({ items: z.array(z.object({ id: z.uuid(), name: z.string() })) });
const registeredSchema = z.object({ id: z.uuid(), payment_id: z.uuid() });
const paymentPageSchema = z.object({
  items: z.array(
    z.object({
      id: z.uuid(),
      person_name: z.string().nullable(),
      amount: z.string(),
      cancelled_at: z.string().nullable(),
      cancelled_by_name: z.string().nullable(),
      cancel_reason: z.string().nullable(),
    }),
  ),
  total: z.number(),
});
const membershipPageSchema = z.object({ items: z.array(z.object({ status: z.string().nullable() })) });

const listToday = async () => {
  const day = getGymToday();
  const items: z.infer<typeof paymentPageSchema>['items'] = [];
  let total = 1;

  for (let page = 1; items.length < total; page += 1) {
    const path = `/payments?size=100&sort=created_at&day=${day}&page=${page}`;
    const answer = await callApi('staff', path, paymentPageSchema);
    total = answer.total;

    if (answer.items.length === 0) break;

    items.push(...answer.items);
  }

  return { items, total };
};

const registerPayingMember = async () => {
  const { name, email, contactNumber } = createTestPerson('Payer');
  const { items } = await callApi('staff', '/packages?size=100', packagePageSchema);
  const monthly = items.find((item) => item.name === 'Test Monthly');

  if (!monthly) throw new Error('There is no Test Monthly package. Run --project=data first.');

  const saved = await callApi('staff', '/members', registeredSchema, {
    method: 'POST',
    data: {
      name,
      email,
      contact_number: contactNumber,
      birth_date: '1995-05-05',
      emergency_contact_name: 'Test Contact',
      emergency_contact_number: '09170000001',
      has_consented: true,
      package_id: monthly.id,
      payment_method: 'gcash',
    },
  });

  return { ...saved, name };
};

const findRow = async (page: Page, name: string) => {
  const row = page.getByRole('row').filter({ has: page.getByRole('cell', { name, exact: true }) });
  const next = page.getByRole('button', { name: 'Next', exact: true });

  await expect(next).toBeVisible();

  while ((await row.count()) === 0 && (await next.isEnabled())) await next.click();

  await expect(row).toBeVisible();

  return row;
};

test('payments offer no End shift', async ({ page }) => {
  await page.goto('/payments');
  await expect(page.getByRole('heading', { level: 1, name: 'Payments' })).toBeVisible();

  await expect(page.getByRole('link', { name: 'End shift' })).toHaveCount(0);
});

test('the end of shift page does not exist', async ({ page }) => {
  const response = await page.goto('/payments/end-shift');

  expect(response?.status()).toBe(404);
});

test('the page shows the payments of today and pages through them', async ({ page }) => {
  await expect(async () => {
    await page.goto('/payments');
    const { items, total } = await listToday();
    const counted = items.filter(({ cancelled_at: cancelledAt }) => cancelledAt === null);
    const sum = counted.reduce((all, { amount }) => all + Number(amount), 0).toFixed(2);

    await expect(page.locator('dl > *', { hasText: 'Total today' })).toContainText(formatPeso(sum), { timeout: 2_000 });
    await expect(page.getByText(`${formatLongDate(getGymToday())}. Today so far.`)).toBeVisible({ timeout: 2_000 });
    await expect(page.getByText(`Showing ${Math.min(PAGE_SIZE, total)} of ${total}.`)).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 30_000 });

  const next = page.getByRole('button', { name: 'Next', exact: true });
  const { total } = await listToday();
  await expect(page.getByRole('button', { name: 'Previous', exact: true })).toBeDisabled();

  if (total <= PAGE_SIZE) {
    await expect(next).toBeDisabled();
    return;
  }

  await next.click();
  await expect(page).toHaveURL(/page=2/);
  await page.getByRole('button', { name: 'Previous', exact: true }).click();
  await expect(page).toHaveURL(/\/payments$/);
});

test('a payment is cancelled only with a reason and an Admin password', async ({ page }) => {
  const { id: memberId, payment_id: paymentId, name } = await registerPayingMember();

  await page.goto('/payments');
  const row = await findRow(page, name);
  await expect(row).toContainText('Test Monthly, new member');
  await expect(row).toContainText('GCash');
  await expect(row).toContainText('₱1,500');

  await row.getByRole('button', { name: `Cancel payment from ${name}` }).click();
  const dialog = page.getByRole('dialog', { name: 'Cancel this payment?' });
  await expect(dialog).toContainText(`from ${name}`);
  await expect(dialog).toContainText('the membership it paid for ends');
  await dialog.getByRole('button', { name: 'Keep payment' }).click();
  await expect(dialog).toBeHidden();
  await row.getByRole('button', { name: `Cancel payment from ${name}` }).click();

  await dialog.getByRole('button', { name: 'Cancel payment' }).click();
  await expect(dialog.getByText('Say why this payment is cancelled.')).toBeVisible();
  await expect(dialog.getByText("Enter the Admin's password.")).toBeVisible();

  await dialog.getByLabel('Reason').fill(REASON);

  if (await canTryWrongPassword('staff')) {
    await dialog.getByLabel('Admin password').fill('not the admin password');
    await dialog.getByRole('button', { name: 'Cancel payment' }).click();
    await expect(dialog.getByText('This password is not right.')).toBeVisible();
    await expect(dialog.getByLabel('Reason')).toHaveValue(REASON);
    expect((await listToday()).items.find(({ id }) => id === paymentId)?.cancelled_at).toBeNull();
  }

  await dialog.getByLabel('Admin password').fill(getAccount('admin').password);
  await dialog.getByRole('button', { name: 'Cancel payment' }).click();
  await expect(page.getByText('Payment cancelled', { exact: true })).toBeVisible();
  await expect(dialog).toBeHidden();

  await page.goto('/payments');
  const cancelled = await findRow(page, name);
  const saved = (await listToday()).items.find(({ id }) => id === paymentId);
  expect(saved?.cancel_reason).toBe(REASON);
  await expect(cancelled).toContainText(`Cancelled by ${saved?.cancelled_by_name}: ${REASON}`);
  await expect(cancelled.locator('s')).toHaveText('₱1,500');
  await expect(cancelled.getByRole('button')).toHaveCount(0);

  const { items } = await callApi('staff', `/members/${memberId}/memberships`, membershipPageSchema);
  expect(items.map(({ status }) => status)).toEqual([null]);
});

const recordedPageSchema = z.object({
  items: z.array(z.object({ item_name: z.string(), amount: z.coerce.number(), method: z.string() })),
});

test('Staff record what a member paid, and the wrong details are refused first', async ({ page }) => {
  test.slow();
  const member = await registerMember('Desk');
  const coach = await callApi('coach', '/auth/me', z.object({ name: z.string() }));
  const listPayments = async () =>
    (await callApi('staff', `/payments?size=100&day=${getGymToday()}&person_id=${member.id}`, recordedPageSchema)).items;
  const before = (await listPayments()).length;
  const dialog = page.getByRole('dialog', { name: 'Record a payment' });

  const chooseMember = async () => {
    await page.getByRole('button', { name: 'Record payment' }).click();
    await dialog.getByLabel('Name, contact number or account number').fill(member.name);
    await dialog.getByRole('button', { name: `Choose ${member.name}` }).click();
  };

  await page.goto('/payments');
  await chooseMember();
  await dialog.getByRole('button', { name: 'Record payment' }).click();
  await expect(dialog.getByText('Choose a package.')).toBeVisible();

  await dialog.getByRole('radio', { name: /Test Day Pass/ }).check();
  await dialog.getByLabel('Amount received').fill('100');
  await dialog.getByRole('button', { name: 'Record ₱150' }).click();
  await expect(dialog.getByLabel('Amount received')).toHaveAttribute('aria-invalid', 'true');
  expect(await listPayments()).toHaveLength(before);

  await dialog.getByLabel('Amount received').fill('200');
  await expect(dialog.getByText('₱50', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Record ₱150' }).click();
  await expect(page.getByText('Payment recorded', { exact: true })).toBeVisible();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/payments$/);
  await expect(page.getByRole('cell', { name: member.name, exact: true }).first()).toBeVisible();

  await chooseMember();
  await dialog.getByRole('radio', { name: /Test Coaching 10/ }).check();
  await dialog.getByRole('radio', { name: 'GCash' }).check();
  await dialog.getByRole('button', { name: 'Record ₱4,000' }).click();
  await expect(dialog.getByText('Choose a coach.')).toBeVisible();
  await dialog.getByLabel('Coach', { exact: true }).click();
  await page.getByRole('option', { name: new RegExp(`^${coach.name}`) }).click();
  await dialog.getByRole('button', { name: 'Record ₱4,000' }).click();
  await expect(dialog).toBeHidden();

  const saved = await listPayments();
  expect(saved).toHaveLength(before + 2);
  expect(saved).toContainEqual(expect.objectContaining({ amount: 150, method: 'cash' }));
  expect(saved).toContainEqual({ item_name: 'Test Coaching 10', amount: 4000, method: 'gcash' });
});
