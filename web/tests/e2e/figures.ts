import { expect, type Page } from '@playwright/test';

type FigureCheck<Data> = {
  path: string;
  read: () => Promise<Data>;
  expected: (data: Data) => Record<string, string>;
};

const readFigure = (page: Page, label: string): Promise<string> =>
  page
    .getByRole('main')
    .locator('dl > div')
    .filter({ has: page.locator('dt', { hasText: new RegExp(`^${label}$`) }) })
    .locator('dd > span')
    .first()
    .innerText({ timeout: 5_000 });

/** Other tests add payments and visits meanwhile, so the screen may match the API right before or right after. */
export const expectFigures = <Data>(page: Page, { path, read, expected }: FigureCheck<Data>): Promise<void> =>
  expect(async () => {
    const before = expected(await read());
    await page.goto(path);
    const shown: Record<string, string> = {};

    for (const label of Object.keys(before)) shown[label] = await readFigure(page, label);

    const after = expected(await read());

    Object.entries(shown).forEach(([label, value]) => {
      expect([before[label], after[label]], label).toContain(value);
    });
  }).toPass({ timeout: 50_000 });

/** The API's own CSV: every cell quoted, a quote doubled. */
export const parseCsv = (content: string): string[][] =>
  content
    .replace(/^\uFEFF/, '')
    .trimEnd()
    .split('\r\n')
    .map((line) => [...line.matchAll(/"((?:[^"]|"")*)"/g)].map(([, cell = '']) => cell.replaceAll('""', '"')));
