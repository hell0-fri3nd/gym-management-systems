import { expect, test } from '@playwright/test';

type OpenPage = {
  path: string;
  heading: string | RegExp;
};

export const testOpenPages = (pages: readonly OpenPage[]): void =>
  pages.forEach(({ path, heading }) => {
    test(`opens ${path}`, async ({ page }) => {
      await page.goto(path);

      await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible();
    });
  });

export const testRefusedPages = (paths: readonly string[]): void =>
  paths.forEach((path) => {
    test(`is refused ${path}`, async ({ page }) => {
      await page.goto(path);

      await expect(page.getByRole('heading', { level: 1, name: "You can't open this page" })).toBeVisible();
    });
  });
