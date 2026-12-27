import { expect, test } from '@playwright/test';

import { TEST_ROLES } from '../../e2e/support/roles';
import { toDay } from '../coaching/clock';
import { readPerson } from '../coaching/desk';
import { read, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { addUp, toCentavos } from './figures';
import {
  adminDashboardSchema,
  coachDashboardSchema,
  dashboardSchema,
  memberDashboardSchema,
  staffDashboardSchema,
} from './schemas';

const PATH = '/reports/dashboard';

TEST_ROLES.forEach((role) => {
  test(`${role} gets their own dashboard, asked for or not`, async () => {
    expect((await read(role, 'GET', PATH, dashboardSchema)).view).toBe(role);
    expect((await read(role, 'GET', `${PATH}?view=${role}`, dashboardSchema)).view).toBe(role);
  });

  TEST_ROLES.filter((view) => view !== role).forEach((view) => {
    test(`${role} is refused the ${view} dashboard`, async () => {
      expectError(await send(role, 'GET', `${PATH}?view=${view}`), 403);
    });
  });
});

test('an unknown view or filter is refused', async () => {
  expectInvalid(await send('admin', 'GET', `${PATH}?view=owner`), 'view');
  expectInvalid(await send('admin', 'GET', `${PATH}?day=2020-01-01`), 'day');
});

test('the sales of an admin add up per package and per week of this month', async () => {
  const before = toDay(new Date());
  const dashboard = await read('admin', 'GET', PATH, adminDashboardSchema);
  const after = toDay(new Date());
  const { sales_total: total, package_sales: packages, weekly_sales: weeks } = dashboard;

  expect([before, after]).toContain(dashboard.ends_on);
  expect(dashboard.starts_on).toBe(`${dashboard.ends_on.slice(0, 7)}-01`);
  expect(addUp(packages.map((item) => item.total))).toBe(toCentavos(total));
  expect(addUp(weeks.map((week) => week.total))).toBe(toCentavos(total));
  expect(weeks.at(0)?.starts_on).toBe(dashboard.starts_on);
  expect(weeks.at(-1)?.ends_on).toBe(dashboard.ends_on);
  expect(weeks).toHaveLength(Math.ceil(Number(dashboard.ends_on.slice(8)) / 7));
});

test('running members are the active and the expiring ones', async () => {
  await expect(async () => {
    const dashboard = await read('admin', 'GET', PATH, adminDashboardSchema);

    expect(dashboard.running_members).toBe(dashboard.active_members + dashboard.expiring_members);
  }).toPass({ timeout: 10_000 });
});

test('the accounts of an admin list the staff and the coach', async () => {
  const [staff, coach] = [await readPerson('staff'), await readPerson('coach')];
  const { staff_accounts: accounts } = await read('admin', 'GET', PATH, adminDashboardSchema);

  expect(accounts.find(({ id }) => id === staff.id)).toMatchObject({ name: staff.name, roles: ['staff'] });
  expect(accounts.find(({ id }) => id === coach.id)).toMatchObject({ name: coach.name, roles: ['coach'] });
});

test('the sales of staff add up, and renewals come earliest first', async () => {
  const { sales, renewals } = await read('staff', 'GET', PATH, staffDashboardSchema);
  const kinds = [sales.memberships, sales.day_passes, sales.coaching];

  expect(addUp(kinds.map(({ total }) => total))).toBe(toCentavos(sales.total));
  expect(renewals.map((renewal) => renewal.ends_on)).toEqual(renewals.map((renewal) => renewal.ends_on).sort());
});

test('the figures of a coach match the sessions and clients listed', async () => {
  const { schedule, clients, active_clients: count } = await read('coach', 'GET', PATH, coachDashboardSchema);

  expect(schedule.today).toHaveLength(schedule.sessions_today);
  expect(schedule.today.filter(({ status }) => status === 'done')).toHaveLength(schedule.sessions_done_today);
  expect(clients).toHaveLength(count);
  expect(clients.every((client) => client.sessions_left <= client.session_count)).toBe(true);
});

test('the latest visits of a member come first', async () => {
  const { recent_visits: visits } = await read('member', 'GET', PATH, memberDashboardSchema);
  const moments = visits.map((visit) => Date.parse(visit));

  expect(moments).toEqual([...moments].sort((first, second) => second - first));
});
