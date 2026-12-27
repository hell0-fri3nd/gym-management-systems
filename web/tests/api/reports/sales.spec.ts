import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { toClock, toDay } from '../coaching/clock';
import { cancelPayment, clearSales, createPackage, readPerson, registerMember } from '../coaching/desk';
import { read, send } from '../support/client';
import { expectInvalid } from '../support/contract';

import { addUp, readCsv, toCentavos } from './figures';
import { adminDashboardSchema, salesReportSchema, staffDashboardSchema } from './schemas';

const PRICE = '50000.00';
const HALF_PRICE = 2_500_000;
const HEADER = [
  'Date',
  'Time',
  'Paid by',
  'Item',
  'Kind',
  'Method',
  'Currency',
  'Amount',
  'Cancelled amount',
  'Received by',
];
const NOTHING = { count: 0, total: '0.00' };
const NO_SALES = { total: '0.00', memberships: NOTHING, day_passes: NOTHING, coaching: NOTHING, cancelled: NOTHING };

const paymentPageSchema = z.object({ items: z.array(z.object({ id: z.uuid(), created_at: z.iso.datetime() })) });

const readSales = (query = '') => read('admin', 'GET', `/reports/sales${query}`, salesReportSchema);

const readPackageSales = async (packageId: string) => {
  const { package_sales: sales } = await read('admin', 'GET', '/reports/dashboard', adminDashboardSchema);

  return sales.find(({ package_id: id }) => id === packageId);
};

const readStaffSales = async () =>
  toCentavos((await read('staff', 'GET', '/reports/dashboard', staffDashboardSchema)).sales.total);

test.afterAll(clearSales);

test('a sale is counted for who received it, and a cancelled one is kept apart', async () => {
  test.slow();

  const admin = await readPerson('admin');
  const packageSold = await createPackage({ kind: 'membership', length: 30, price: PRICE });
  const staffBefore = await readStaffSales();
  const member = await registerMember({ packageId: packageSold.id, soldBy: 'admin' });
  const { items } = await read('admin', 'GET', `/payments?person_id=${member.id}`, paymentPageSchema);
  const paidAt = new Date(items[0].created_at);
  const day = toDay(paidAt);
  const query = `?period=day&day=${day}`;
  const row = [day, toClock(paidAt), member.name, `${packageSold.name}, new member`, 'membership', 'cash', 'PHP'];
  const findRows = async (period: 'day' | 'month') =>
    (await readCsv('sales', { period, day })).filter((cells) => cells[2] === member.name);

  const sold = await readSales(query);
  const received = sold.staff.find(({ user_id: id }) => id === admin.id);
  expect(sold).toMatchObject({ period: 'day', starts_on: day, ends_on: day });
  expect(toCentavos(sold.summary.memberships.total)).toBeGreaterThanOrEqual(toCentavos(PRICE));
  expect(received?.name).toBe(admin.name);
  expect(toCentavos(received?.total ?? '0')).toBeGreaterThanOrEqual(toCentavos(PRICE));
  expect((await readStaffSales()) - staffBefore).toBeLessThan(HALF_PRICE);
  expect(await findRows('day')).toEqual([[...row, PRICE, '0.00', admin.name]]);
  expect(await findRows('month')).toEqual([[...row, PRICE, '0.00', admin.name]]);
  expect(await readPackageSales(packageSold.id)).toEqual({
    package_id: packageSold.id,
    name: packageSold.name,
    price: PRICE,
    sold: 1,
    total: PRICE,
  });

  await cancelPayment(member.paymentId);

  const { summary } = await readSales(query);
  expect(summary.cancelled.count).toBeGreaterThanOrEqual(sold.summary.cancelled.count + 1);
  expect(toCentavos(summary.cancelled.total)).toBeGreaterThanOrEqual(
    toCentavos(sold.summary.cancelled.total) + toCentavos(PRICE),
  );
  expect(toCentavos(sold.summary.total) - toCentavos(summary.total)).toBeGreaterThan(HALF_PRICE);
  expect(await findRows('day')).toEqual([[...row, '0.00', PRICE, admin.name]]);
  expect(await readPackageSales(packageSold.id)).toBeUndefined();
});

test('this month is the default, and its days, kinds and people add up to the total', async () => {
  const before = toDay(new Date());
  const report = await readSales();
  const after = toDay(new Date());
  const { summary, days, staff } = report;
  const kinds = [summary.memberships, summary.day_passes, summary.coaching];

  expect(report.period).toBe('month');
  expect([before, after]).toContain(days.at(-1)?.day);
  expect(report.starts_on).toBe(days[0].day);
  expect(days).toHaveLength(Number(days.at(-1)?.day.slice(8)));
  expect(addUp(kinds.map(({ total }) => total))).toBe(toCentavos(summary.total));
  expect(addUp(days.map(({ total }) => total))).toBe(toCentavos(summary.total));
  expect(addUp(staff.map(({ total }) => total))).toBe(toCentavos(summary.total));
  expect(addUp(days.map(({ cancelled }) => cancelled.total))).toBe(toCentavos(summary.cancelled.total));
  expect(staff.reduce((sum, { count }) => sum + count, 0)).toBe(kinds.reduce((sum, { count }) => sum + count, 0));
});

test('a month without sales is zero on each of its days, and its file has only the header', async () => {
  const { days, ...report } = await readSales('?period=month&day=2020-02-15');

  expect(report).toEqual({
    period: 'month',
    starts_on: '2020-02-01',
    ends_on: '2020-02-29',
    currency: 'PHP',
    summary: NO_SALES,
    change_percent: null,
    staff: [],
  });
  expect(days).toHaveLength(29);
  expect(days[28]).toEqual({ day: '2020-02-29', ...NO_SALES });
  expect(await readCsv('sales', { period: 'month', day: '2020-02-15' })).toEqual([HEADER]);
  expect(await readCsv('sales', { period: 'day', day: '2020-02-15' })).toEqual([HEADER]);
});

[
  { query: 'period=week', field: 'period' },
  { query: 'day=2020-02-30', field: 'day' },
  { query: 'day=1999-12-31', field: 'day' },
  { query: 'format=pdf', field: 'format' },
  { query: 'month=2', field: 'month' },
].forEach(({ query, field }) => {
  test(`the sales report refuses ${query}`, async () => {
    expectInvalid(await send('admin', 'GET', `/reports/sales?${query}`), field);
  });
});
