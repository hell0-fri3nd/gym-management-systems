import { test as setup } from '@playwright/test';
import { z } from 'zod';

import { callApi } from './support/api';
import { getAccount } from './support/env';

const PACKAGES = [
  { name: 'Test Day Pass', kind: 'day_pass', length: 1, price: '150.00' },
  { name: 'Test Monthly', kind: 'membership', length: 30, price: '1500.00' },
  { name: 'Test Coaching 10', kind: 'coaching', length: 10, price: '4000.00' },
] as const;

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7];
const MIN_SESSIONS_LEFT = 3;

const savedSchema = z.object({ id: z.uuid() });

const packagePageSchema = z.object({
  items: z.array(z.object({ id: z.uuid(), name: z.string(), kind: z.string(), is_on_sale: z.boolean() })),
  total: z.number(),
});

const openingHoursSchema = z.object({
  week: z.array(z.object({ weekday: z.number(), opening_time: z.string().nullable() })),
  holidays: z.array(z.unknown()),
});

const membershipPageSchema = z.object({ items: z.array(z.object({ status: z.string().nullable() })) });

const packPageSchema = z.object({ items: z.array(z.object({ coach_user_id: z.uuid(), sessions_left: z.number() })) });

const saleSchema = z.object({ payment_id: z.uuid() });

const listPackages = async () => {
  const items: z.infer<typeof packagePageSchema>['items'] = [];
  let total = 1;

  for (let page = 1; items.length < total; page += 1) {
    const answer = await callApi('admin', `/packages?size=100&sort=created_at&page=${page}`, packagePageSchema);

    if (answer.items.length === 0) break;

    items.push(...answer.items);
    total = answer.total;
  }

  return items;
};

const preparePackages = async (): Promise<Map<string, string>> => {
  const saved = await listPackages();
  const { password } = getAccount('admin');
  const ids = new Map<string, string>();

  for (const wanted of PACKAGES) {
    const found = saved.find(({ name }) => name === wanted.name);

    if (found && found.kind !== wanted.kind) throw new Error(`${wanted.name} is saved as ${found.kind}.`);

    if (found && !found.is_on_sale) {
      const data = { is_on_sale: true, password };
      await callApi('admin', `/packages/${found.id}`, savedSchema, { method: 'PATCH', data });
    }

    const { id } =
      found ??
      (await callApi('admin', '/packages', savedSchema, {
        method: 'POST',
        data: { ...wanted, is_on_sale: true, password },
      }));

    ids.set(wanted.kind, id);
  }

  return ids;
};

const prepareOpeningHours = async () => {
  const { week, holidays } = await callApi('admin', '/opening-hours', openingHoursSchema);

  if (week.some(({ opening_time: opens }) => opens !== null)) return;

  await callApi('admin', '/opening-hours', z.unknown(), {
    method: 'PUT',
    data: {
      week: WEEKDAYS.map((weekday) => ({ weekday, opening_time: '06:00', closing_time: '22:00' })),
      holidays,
    },
  });
};

const prepareMember = async (packageIds: Map<string, string>) => {
  const member = await callApi('member', '/auth/me', savedSchema);
  const coach = await callApi('coach', '/auth/me', savedSchema);
  const memberships = await callApi('staff', `/members/${member.id}/memberships?size=100`, membershipPageSchema);
  const packs = await callApi('staff', `/members/${member.id}/coaching-packs?size=100`, packPageSchema);

  if (!memberships.items.some(({ status }) => status === 'active' || status === 'expiring')) {
    await callApi('staff', `/members/${member.id}/memberships`, saleSchema, {
      method: 'POST',
      data: { package_id: packageIds.get('membership'), method: 'cash' },
    });
  }

  const hasSessions = packs.items.some(
    ({ coach_user_id: coachId, sessions_left: left }) => coachId === coach.id && left >= MIN_SESSIONS_LEFT,
  );

  if (hasSessions) return;

  await callApi('staff', `/members/${member.id}/coaching-packs`, saleSchema, {
    method: 'POST',
    data: { package_id: packageIds.get('coaching'), method: 'cash', coach_user_id: coach.id },
  });
};

setup('prepares packages, opening hours and what the sample member bought', async () => {
  const packageIds = await setup.step('packages on sale', preparePackages);

  await setup.step('opening hours', prepareOpeningHours);
  await setup.step('membership and coaching pack of the sample member', () => prepareMember(packageIds));
});
