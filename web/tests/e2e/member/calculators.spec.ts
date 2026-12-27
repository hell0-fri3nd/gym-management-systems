import { expect, test } from '@playwright/test';

test('BMI is calculated from height and weight', async ({ page }) => {
  await page.goto('/calculators');
  await page.getByLabel('Height', { exact: true }).fill('170');
  await page.getByLabel('Weight', { exact: true }).fill('65');
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();

  await expect(page.getByText('22.5', { exact: true })).toBeVisible();
  await expect(page.getByText(/estimates, not medical advice/)).toBeVisible();
});
