import { expect, type Page, test as setup } from '@playwright/test';

import { getAccount, getRootEnv } from './support/env';
import { getStoragePath, TEST_ROLES } from './support/roles';

const finishOnboarding = async (page: Page, pin: string) => {
  await page.getByLabel('New PIN', { exact: true }).fill(pin);
  await page.getByLabel('New PIN again').fill(pin);
  await page.getByRole('button', { name: 'Set PIN' }).click();
  await page.getByRole('link', { name: 'Skip for now' }).click();
  await page.getByRole('link', { name: 'Go to dashboard' }).click();
};

TEST_ROLES.forEach((role) => {
  setup(`signs in as ${role}`, async ({ page }) => {
    const { email, password } = getAccount(role);
    const { E2E_PIN: pin } = getRootEnv();

    await page.goto('/sign-in');
    await page.getByLabel('Email or contact number').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL(/\/(dashboard|onboarding)/);

    if (page.url().includes('/onboarding')) await finishOnboarding(page, pin);

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole('button', { name: /^Your menu/ })).toBeVisible();
    await page.context().storageState({ path: getStoragePath(role) });
  });
});
