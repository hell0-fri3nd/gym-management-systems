import { expect, test } from '@playwright/test';

import { createTestPerson } from '../support/people';

test.use({ storageState: { cookies: [], origins: [] } });

test('asking for a password link needs an account, and never says whether it exists', async ({ page }) => {
  await page.goto('/sign-in');
  await page.getByRole('link', { name: /forgot/i }).click();
  await expect(page).toHaveURL(/\/forgot-password$/);

  const field = page.getByLabel('Email or contact number');
  await page.getByRole('button', { name: 'Send link' }).click();
  await expect(field).toHaveAttribute('aria-invalid', 'true');

  await field.fill(createTestPerson('Nobody').email);
  await page.getByRole('button', { name: 'Send link' }).click();
  await expect(page.getByText('Request received')).toBeVisible();

  await page.getByRole('link', { name: 'Back to sign in' }).click();
  await expect(page).toHaveURL(/\/sign-in/);
});

test('a password can only be set with a working link', async ({ page }) => {
  await page.goto('/set-password');
  await expect(page.getByText('Open the link from your text')).toBeVisible();

  await page.goto('/sign-in');
  await page.goto('/set-password#token=not-a-real-token');
  const field = page.getByLabel('New password');
  await expect(field).toBeVisible();
  expect(page.url()).not.toContain('token');

  await field.fill('short');
  await page.getByRole('button', { name: 'Save password' }).click();
  await expect(field).toHaveAttribute('aria-invalid', 'true');

  await field.fill(`Unused-${crypto.randomUUID()}`);
  await page.getByRole('button', { name: 'Save password' }).click();
  await expect(page.getByText('This link no longer works')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ask for a new link' })).toBeVisible();
});
