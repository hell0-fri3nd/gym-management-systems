import { z } from 'zod';

import { getAccount } from '../../e2e/support/env';
import { createTestPerson } from '../../e2e/support/people';
import { expectStatus, read, send } from '../support/client';

const packageSchema = z.object({ id: z.uuid(), name: z.string(), is_on_sale: z.boolean() });
const packagePageSchema = z.object({ items: z.array(packageSchema) });
const registeredSchema = z.object({ id: z.uuid(), membership_id: z.uuid() });

const PREFERRED_PACKAGE = 'Test Monthly';
const MANILA = 'Asia/Manila';
const DAY_MS = 86_400_000;

export const getManilaDay = (daysAhead = 0): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: MANILA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(Date.now() + daysAhead * DAY_MS));

export const isReminderTime = (): boolean => {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', { timeZone: MANILA, hour: '2-digit', hourCycle: 'h23' }).format(new Date()),
  );

  return hour >= 8 && hour < 20;
};

const getMembershipPackageId = async (): Promise<string> => {
  const path = '/packages?kind=membership&sort=created_at&size=100';
  const { items } = await read('admin', 'GET', path, packagePageSchema);
  const onSale = items.filter((item) => item.is_on_sale);
  const found = onSale.find(({ name }) => name === PREFERRED_PACKAGE) ?? onSale.at(0);

  if (found) return found.id;

  const { id } = await read('admin', 'POST', '/packages', packageSchema, {
    status: 201,
    data: {
      name: createTestPerson('Reminder Monthly').name,
      kind: 'membership',
      length: 30,
      price: '1500.00',
      is_on_sale: true,
      password: getAccount('admin').password,
    },
  });

  return id;
};

export const registerMember = async (startsOn?: string): Promise<string> => {
  const { name, email, contactNumber } = createTestPerson('Reminded');
  const { id } = await read('admin', 'POST', '/members', registeredSchema, {
    status: 201,
    data: {
      name,
      email,
      contact_number: contactNumber,
      birth_date: '1995-05-05',
      emergency_contact_name: 'Test Emergency',
      emergency_contact_number: '09170000000',
      has_consented: true,
      package_id: await getMembershipPackageId(),
      payment_method: 'cash',
      starts_on: startsOn,
    },
  });

  return id;
};

export const sellMembership = async (memberId: string): Promise<void> => {
  const data = { package_id: await getMembershipPackageId(), method: 'cash' };

  expectStatus(await send('admin', 'POST', `/members/${memberId}/memberships`, { data }), 201);
};
