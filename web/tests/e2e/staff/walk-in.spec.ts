import { expect, type Page, test } from '@playwright/test';

import { getEmail } from '../support/roles';
import { createTestPerson } from '../support/people';
import { chooseTestDayPass, findPackageId, findRow, findVisits, listPaymentsOf } from './attendance';

const INSIDE = 'Walk-ins in the gym now';

type Guest = { name: string; email: string };

const fillWalkIn = async (page: Page, { name, email }: Guest) => {
  await page.goto('/check-in?tab=walk-in');
  await chooseTestDayPass(page);
  await page.getByLabel(/^Email/).fill(email);
  await page.getByLabel('Full name').fill(name);
  await page.getByRole('checkbox', { name: /privacy notice/ }).check();
};

const submit = (page: Page) => page.getByRole('button', { name: 'Record ₱150 and check in' }).click();

test('a walk-in without an email or consent is refused and nothing is saved', async ({ page }) => {
  const { name } = createTestPerson('Refused');

  await fillWalkIn(page, { name, email: '' });
  await page.getByRole('checkbox', { name: /privacy notice/ }).uncheck();
  await submit(page);

  await expect(page.getByLabel(/^Email/)).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Ask them to agree to the privacy notice first.')).toBeVisible();
  await expect(page.getByLabel('Full name')).toHaveValue(name);
  expect(await findVisits('waiting', name)).toEqual([]);
  expect(await findVisits('done_today', name)).toEqual([]);
});

test('a member’s email is refused and the typed details stay', async ({ page }) => {
  const { name } = createTestPerson('Refused');

  await fillWalkIn(page, { name, email: getEmail('member') });
  await submit(page);

  await expect(page.getByText('This is a member’s email. Search their name instead.').first()).toBeVisible();
  await expect(page.getByLabel('Full name')).toHaveValue(name);
  expect(await findVisits('done_today', name)).toEqual([]);
});

test('a walk-in without a contact number pays once, comes in, and leaves', async ({ page }) => {
  const guest = createTestPerson('Walkin');

  await fillWalkIn(page, guest);
  await page.getByRole('radio', { name: 'GCash' }).check();
  await submit(page);
  await expect(page.getByText(`${guest.name} checked in at`)).toBeVisible();
  await expect(page.getByText('Payment recorded', { exact: true })).toBeVisible();

  const [visit, ...otherVisits] = await findVisits('done_today', guest.name);
  expect(otherVisits).toEqual([]);
  expect(visit).toMatchObject({ state: 'checked_in', method: 'staff', person: { type: 'guest' } });

  const payments = await listPaymentsOf(visit?.person?.id ?? '');
  expect(payments).toEqual([
    { id: visit?.payment_id, amount: 150, method: 'gcash', package_id: await findPackageId('Test Day Pass') },
  ]);

  await page.getByRole('button', { name: 'Next walk-in' }).click();
  await expect(page.getByLabel('Full name')).toHaveValue('');

  await page.reload();
  await findRow(page, INSIDE, guest.name).getByRole('button', { name: 'Check out' }).click();
  await expect(page.getByText(`${guest.name} checked out`)).toBeVisible();
  await expect(findRow(page, INSIDE, guest.name)).toHaveCount(0);
  await expect(findRow(page, 'Checked out today', guest.name)).toBeVisible();

  const [left] = await findVisits('done_today', guest.name);
  expect(left?.state).toBe('checked_out');
  expect(left?.checked_out_at).not.toBeNull();
});

test('after an undo the same walk-in is not charged again', async ({ page }) => {
  const guest = createTestPerson('Undone');

  await fillWalkIn(page, guest);
  await submit(page);
  await expect(page.getByText(`${guest.name} checked in at`)).toBeVisible();
  await page.getByRole('button', { name: 'Undo check-in' }).click();
  await expect(page.getByText('Check-in undone', { exact: true })).toBeVisible();
  await expect.poll(() => findVisits('done_today', guest.name)).toEqual([]);

  await fillWalkIn(page, guest);
  await submit(page);
  await expect(page.getByText(/was already recorded\. Nothing more was charged\./)).toBeVisible();

  const [visit] = await findVisits('done_today', guest.name);
  const payments = await listPaymentsOf(visit?.person?.id ?? '');
  expect(payments.map(({ id }) => id)).toEqual([visit?.payment_id]);

  await findRow(page, INSIDE, guest.name).getByRole('button', { name: 'Check out' }).click();
  await expect(page.getByText(`${guest.name} checked out`)).toBeVisible();
});
