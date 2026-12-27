import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { callApi } from '../support/api';
import { canTryWrongPassword, TOO_MANY_TRIES } from '../support/wrong-password';

const profileSchema = z.object({
  name: z.string(),
  contact_number: z.string(),
  email: z.string().nullable(),
  roles: z.array(z.string()),
});
const devicesSchema = z.object({ total: z.number() });

const readProfile = () => callApi('staff', '/users/me', profileSchema);

test('the profile shows and saves what the API has', async ({ page }) => {
  const saved = await readProfile();
  const newName = `${saved.name} Edited`;

  await page.goto('/account');
  await expect(page.getByLabel('Full name')).toHaveValue(saved.name);
  await expect(page.getByLabel('Contact number')).toHaveValue(
    saved.contact_number.replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3'),
  );
  await expect(page.getByLabel('Email')).toHaveValue(saved.email ?? '');

  try {
    await page.getByLabel('Full name').fill(newName);
    await page.getByRole('button', { name: 'Save profile' }).click();
    await expect(page.getByText('Profile saved')).toBeVisible();
    expect((await readProfile()).name).toBe(newName);

    await page.reload();
    await expect(page.getByLabel('Full name')).toHaveValue(newName);
  } finally {
    await callApi('staff', '/users/me', profileSchema, { method: 'PATCH', data: { name: saved.name } });
  }

  expect(await readProfile()).toEqual(saved);
});

test('a contact number with missing digits is refused', async ({ page }) => {
  const saved = await readProfile();

  await page.goto('/account');
  await page.getByLabel('Contact number').fill('0917');
  await page.getByRole('button', { name: 'Save profile' }).click();

  await expect(page.getByText('Enter all 11 digits.')).toBeVisible();
  await expect(page.getByLabel('Contact number')).toHaveValue('0917');
  expect((await readProfile()).contact_number).toBe(saved.contact_number);
});

test('a wrong current password is refused', async ({ page }) => {
  test.skip(!(await canTryWrongPassword('staff')), TOO_MANY_TRIES);

  await page.goto('/account');
  await page.getByLabel('Current password').fill('this is not the password');
  await page.getByLabel('New password').fill('a new password nobody gets');
  await page.getByRole('button', { name: 'Change password' }).click();

  await expect(page.getByText('This password is not right.')).toBeVisible();
  await expect(page.getByLabel('Current password')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Password changed')).toBeHidden();
});

test('a new password that is too short is refused', async ({ page }) => {
  await page.goto('/account');
  await page.getByLabel('Current password').fill('anything');
  await page.getByLabel('New password').fill('short');
  await page.getByRole('button', { name: 'Change password' }).click();

  await expect(page.getByText('Use at least 12 characters.')).toBeVisible();
});

test('the device list shows real sign-ins, and the sign-out question can be cancelled', async ({ page }) => {
  const { total } = await callApi('staff', '/users/me/sessions?size=1', devicesSchema);

  expect(total).toBeGreaterThan(0);
  await page.goto('/account');
  await expect(page.getByRole('list', { name: 'Devices' }).getByRole('listitem').first()).toContainText(/\d{1,2}:\d{2} [AP]M/);

  await page.getByRole('button', { name: 'Sign out everywhere else' }).click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('alertdialog')).toBeHidden();
});
