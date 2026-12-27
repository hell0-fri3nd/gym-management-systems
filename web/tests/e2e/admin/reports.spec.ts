import { readFile } from 'node:fs/promises';

import { expect, type Page, test } from '@playwright/test';

import { formatPeso } from '../../../lib/format';
import { attendanceReportSchema, salesReportSchema } from '../../../types/report';
import { expectFigures, parseCsv } from '../figures';
import { callApi } from '../support/api';

test.describe.configure({ timeout: 90_000 });

const DAY_MS = 86_400_000;

const toDay = (moment: Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', dateStyle: 'short' }).format(moment);

const TODAY = toDay(new Date());
const YESTERDAY = toDay(new Date(Date.now() - DAY_MS));
const THIS_MONTH = TODAY.slice(0, 7);

const readSales = (period: string, day: string) =>
  callApi('admin', `/reports/sales?period=${period}&day=${day}`, salesReportSchema);

const readAttendance = (period: string, day: string) =>
  callApi('admin', `/reports/attendance?period=${period}&day=${day}`, attendanceReportSchema);

const download = async (page: Page) => {
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  const file = await waiting;

  return { name: file.suggestedFilename(), rows: parseCsv(await readFile(await file.path(), 'utf8')) };
};

const toCentavos = (amount = '') => Math.round(Number(amount) * 100);

for (const { period, date } of [
  { period: 'month', date: TODAY },
  { period: 'day', date: TODAY },
  { period: 'day', date: YESTERDAY },
]) {
  test(`sales of the ${period} of ${date === TODAY ? 'today' : 'yesterday'} are the API's`, async ({ page }) => {
    await expectFigures(page, {
      path: `/reports?tab=sales&period=${period}&date=${date}`,
      read: () => readSales(period, date),
      expected: ({ summary }) => ({
        'Total sales': formatPeso(summary.total),
        Memberships: formatPeso(summary.memberships.total),
        'Walk-ins and day passes': formatPeso(summary.day_passes.total),
        Coaching: formatPeso(summary.coaching.total),
        Cancelled: String(summary.cancelled.count),
      }),
    });
  });

  test(`attendance of the ${period} of ${date === TODAY ? 'today' : 'yesterday'} is the API's`, async ({ page }) => {
    await expectFigures(page, {
      path: `/reports?tab=attendance&period=${period}&date=${date}`,
      read: () => readAttendance(period, date),
      expected: (report) => ({
        'Check-ins': report.check_ins.toLocaleString('en-US'),
        'Members who came': String(report.members_who_came),
        'Walk-ins': String(report.walk_ins),
      }),
    });
  });
}

test('sales per staff member name who received the money', async ({ page }) => {
  await expect(async () => {
    const { staff } = await readSales('month', TODAY);
    await page.goto('/reports');

    if (staff.length === 0) {
      await expect(page.getByText('No payments in this month')).toBeVisible({ timeout: 5_000 });
      return;
    }

    const table = page.getByRole('table', { name: 'Sales per staff member' });

    for (const { name, total } of staff) {
      const row = table.getByRole('row').filter({ hasText: name ?? 'Removed account' });
      await expect(row).toContainText(formatPeso(total), { timeout: 5_000 });
    }
  }).toPass({ timeout: 50_000 });
});

test('the sales CSV holds every payment and adds up to the total', async ({ page }) => {
  await expect(async () => {
    const before = await readSales('month', TODAY);
    await page.goto('/reports');
    const { name, rows } = await download(page);
    const after = await readSales('month', TODAY);
    const [header = [], ...payments] = rows;
    const amounts = payments.map((row) => toCentavos(row[header.indexOf('Amount')]));
    const sum = amounts.reduce((total, amount) => total + amount, 0);

    expect(name).toBe(`gym-sales-${THIS_MONTH}.csv`);
    expect(header).toContain('Received by');
    expect([before, after].map(({ summary }) => toCentavos(summary.total))).toContain(sum);
  }).toPass({ timeout: 50_000 });

  await expect(page.getByText('Report downloaded').first()).toBeVisible();
});

test('the attendance CSV holds every check-in of the day', async ({ page }) => {
  await expect(async () => {
    const before = await readAttendance('day', TODAY);
    await page.goto(`/reports?tab=attendance&period=day&date=${TODAY}`);
    const { name, rows } = await download(page);
    const after = await readAttendance('day', TODAY);

    expect(name).toBe(`gym-attendance-${TODAY}.csv`);
    expect(rows[0]).toContain('Check-in');
    expect([before.check_ins, after.check_ins]).toContain(rows.length - 1);
  }).toPass({ timeout: 50_000 });
});

test('a download that fails says so and saves nothing', async ({ page }) => {
  await page.route('**/reports/download?*', (route) => route.fulfill({ status: 503 }));
  await page.goto('/reports');
  await page.getByRole('button', { name: 'Download CSV' }).click();

  await expect(page.getByText('Report not downloaded')).toBeVisible();
  await expect(page.getByText('Report downloaded')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Download CSV' })).toBeEnabled();
});

test('tabs, period and dates change the report', async ({ page }) => {
  await page.goto('/reports');
  await page.getByRole('link', { name: 'Attendance', exact: true }).last().click();
  await expect(page).toHaveURL(/tab=attendance/);
  await expect(page.getByRole('heading', { name: 'Busiest hours' })).toBeVisible();

  await page.getByRole('link', { name: 'Sales', exact: true }).click();
  await expect(page).toHaveURL(/tab=sales/);
  await page.getByRole('link', { name: 'Day', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`tab=sales&period=day&date=${TODAY}`));

  await page.getByRole('link', { name: 'Month', exact: true }).click();
  await expect(page).toHaveURL(/period=month/);
  await page.getByRole('button', { name: /^Month: / }).click();
  await page.getByRole('button', { name: 'Previous year' }).click();
  await page.getByRole('link', { name: `January ${Number(TODAY.slice(0, 4)) - 1}` }).click();
  await expect(page).toHaveURL(new RegExp(`date=${Number(TODAY.slice(0, 4)) - 1}-01-01`));
  await expect(page.getByText('No payments in this month')).toBeVisible();
});

test('the day picker offers no day after today', async ({ page }) => {
  await page.goto(`/reports?period=day&date=${TODAY}`);
  await page.getByRole('button', { name: /^Day: / }).click();
  const grid = page.getByRole('grid');
  await expect(grid.locator('[data-today="true"]').getByRole('button')).toBeEnabled();

  const tomorrow = toDay(new Date(Date.now() + DAY_MS));

  if (tomorrow.slice(0, 7) === THIS_MONTH) {
    await expect(grid.locator(`[data-day="${tomorrow}"]`).getByRole('button')).toBeDisabled();
  }

  await expect(page.getByRole('button', { name: /next month/i })).toHaveAttribute('aria-disabled', 'true');
});

test('a date after today falls back to today, and shift summaries are gone', async ({ page }) => {
  await page.goto('/reports?tab=shifts&period=day&date=2999-01-01');

  await expect(page.getByRole('link', { name: 'Sales', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Day', exact: true })).toHaveAttribute('href', new RegExp(`date=${TODAY}`));
  await expect(page.getByText('Shift summaries')).toHaveCount(0);
});
