import { expect, type Locator, type Page } from '@playwright/test';
import { z } from 'zod';

import { getGymToday } from '../../../lib/clock';
import { callApi } from '../support/api';
import { getAccount } from '../support/env';
import { createTestPerson } from '../support/people';

const PAGE_SIZE = 100;
const DAY_PASS = 'Test Day Pass';

const visitSchema = z.object({
  id: z.uuid(),
  state: z.string(),
  method: z.string(),
  name: z.string(),
  checked_out_at: z.string().nullable(),
  payment_id: z.uuid().nullable(),
  person: z.object({ id: z.uuid(), name: z.string(), type: z.string() }).nullable(),
});
const visitPageSchema = z.object({ items: z.array(visitSchema), total: z.number() });
const packagePageSchema = z.object({
  items: z.array(z.object({ id: z.uuid(), name: z.string(), is_on_sale: z.boolean() })),
});
const paymentPageSchema = z.object({
  items: z.array(z.object({ id: z.uuid(), amount: z.coerce.number(), method: z.string(), package_id: z.uuid() })),
});
const registeredSchema = z.object({ id: z.uuid(), payment_id: z.uuid() });

type Person = ReturnType<typeof createTestPerson>;

const listVisits = async (view: 'waiting' | 'done_today') => {
  const items: z.infer<typeof visitSchema>[] = [];

  for (let page = 1, total = 1; items.length < total; page += 1) {
    const answer = await callApi('staff', `/visits?view=${view}&size=${PAGE_SIZE}&page=${page}`, visitPageSchema);

    if (answer.items.length === 0) break;

    items.push(...answer.items);
    total = answer.total;
  }

  return items;
};

export const findVisits = async (view: 'waiting' | 'done_today', name: string) =>
  (await listVisits(view)).filter((visit) => visit.name === name || visit.person?.name === name);

export const listPaymentsOf = async (personId: string) =>
  (await callApi('staff', `/payments?size=100&day=${getGymToday()}&person_id=${personId}`, paymentPageSchema)).items;

export const findPackageId = async (name: string): Promise<string> => {
  const { items } = await callApi('staff', '/packages?size=100', packagePageSchema);
  const found = items.find((item) => item.name === name && item.is_on_sale);

  if (!found) throw new Error(`${name} is not on sale. Run --project=data first.`);

  return found.id;
};

export const registerMember = async (label: string, { hasEnded = false } = {}): Promise<Person & { id: string }> => {
  const person = createTestPerson(label);
  const { id, payment_id: paymentId } = await callApi('staff', '/members', registeredSchema, {
    method: 'POST',
    data: {
      name: person.name,
      email: person.email,
      contact_number: person.contactNumber,
      birth_date: '1995-05-05',
      emergency_contact_name: 'Test Contact',
      emergency_contact_number: '09170000001',
      has_consented: true,
      package_id: await findPackageId('Test Monthly'),
      payment_method: 'cash',
    },
  });

  if (hasEnded) {
    await callApi('staff', `/payments/${paymentId}/cancel`, z.unknown(), {
      method: 'POST',
      data: { reason: 'Attendance test needs an ended membership', password: getAccount('admin').password },
    });
  }

  return { ...person, id };
};

export const chooseTestDayPass = async (scope: Page | Locator): Promise<void> => {
  const option = scope.getByRole('radio', { name: new RegExp(DAY_PASS) });

  await expect(scope.getByText(DAY_PASS).first()).toBeVisible();
  if ((await option.count()) > 0) await option.check();
};

export const findRow = (page: Page, section: string, name: string): Locator =>
  page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: section, exact: true }) })
    .getByRole('listitem')
    .filter({ hasText: name });
