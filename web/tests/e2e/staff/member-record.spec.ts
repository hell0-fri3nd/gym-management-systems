import { expect, type Page, test } from '@playwright/test';
import { z } from 'zod';

import { callApi } from '../support/api';
import { createTestPerson } from '../support/people';

const PACKAGE_NAME = 'Test Monthly';
const SLOW = { timeout: 15_000 };
const TAKEN_EMAIL = 'member@example.com';

const person = createTestPerson('Member');
const saved = { id: '', contactNumber: person.contactNumber };

const packagePageSchema = z.object({
  items: z.array(
    z.object({ name: z.string(), kind: z.string(), length: z.number(), price: z.string(), is_on_sale: z.boolean() }),
  ),
});

const memberSchema = z.object({
  id: z.uuid(),
  account_number: z.string(),
  name: z.string(),
  email: z.string(),
  contact_number: z.string(),
  membership: z.object({ package_name: z.string(), starts_on: z.string(), ends_on: z.string(), status: z.string() }),
});

const editedMemberSchema = memberSchema.extend({ emergency_contact_name: z.string() });

const memberPageSchema = z.object({ items: z.array(memberSchema) });

const membershipPageSchema = z.object({
  items: z.array(z.object({ package_name: z.string(), starts_on: z.string(), ends_on: z.string() })),
});

const paymentPageSchema = z.object({
  items: z.array(z.object({ item_name: z.string(), amount: z.string(), method: z.string(), received_by_name: z.string() })),
});

const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

const getToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date());

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(date),
  );

const formatPeso = (amount: string) => `₱${Number(amount).toLocaleString('en-US')}`;

const getPackage = async () => {
  const { items } = await callApi('staff', '/packages?size=100', packagePageSchema);
  const found = items.find(({ name, is_on_sale: isOnSale }) => name === PACKAGE_NAME && isOnSale);

  if (!found) throw new Error(`"${PACKAGE_NAME}" is not on sale. Run tests/e2e/data.setup.ts first: only an Admin can add it.`);

  return found;
};

const fillDetails = async (page: Page, email: string) => {
  await page.getByLabel('Full name').fill(person.name);
  await page.getByLabel('Contact number').first().fill(person.contactNumber);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Birth date').fill('1994-06-02');

  const emergency = page.getByRole('group', { name: 'Emergency contact' });
  await emergency.getByLabel('Name').fill('Test Emergency');
  await emergency.getByLabel('Contact number').fill('09170000009');
  await page.getByRole('checkbox', { name: /privacy notice/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
};

const choosePackage = async (page: Page) => {
  await page.getByRole('radio', { name: PACKAGE_NAME }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
};

test.describe.configure({ mode: 'serial' });

test('details left empty are refused one by one', async ({ page }) => {
  await getPackage();
  await page.goto('/members/new');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByText('Enter the full name.')).toBeVisible();
  await expect(page.getByText('The member needs to agree before you continue.')).toBeVisible();
  await expect(page.getByLabel('Full name')).toBeFocused();
});

test('an email someone already uses is refused, and what was typed stays', async ({ page }) => {
  await getPackage();
  await page.goto('/members/new');
  await fillDetails(page, TAKEN_EMAIL);
  await choosePackage(page);
  await page.getByRole('radio', { name: 'GCash' }).click();
  await page.getByRole('button', { name: 'Record payment and activate' }).click();

  await expect(page.getByText(/Another account already uses this email/)).toBeVisible(SLOW);
  await expect(page.getByText('is now a member')).toHaveCount(0);

  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('button', { name: 'Back' }).click();

  await expect(page.getByLabel('Email')).toHaveValue(TAKEN_EMAIL);
  await expect(page.getByLabel('Full name')).toHaveValue(person.name);
});

test('a member is registered with their membership and payment', async ({ page }) => {
  const { price, length } = await getPackage();
  const today = getToday();

  await page.goto('/members/new');
  await fillDetails(page, person.email);
  await choosePackage(page);

  await page.getByLabel('Amount received').fill('1');
  await page.getByRole('button', { name: 'Record payment and activate' }).click();
  await expect(page.getByText(/^Below the total/)).toBeVisible();

  await page.getByLabel('Amount received').fill(String(Number(price)));
  await page.getByRole('button', { name: 'Record payment and activate' }).click();
  await expect(page.getByRole('heading', { name: `${person.name} is now a member` })).toBeVisible(SLOW);

  const { items } = await callApi('staff', `/members?search=${encodeURIComponent(person.name)}`, memberPageSchema);
  const [member] = items;

  if (!member) throw new Error(`${person.name} was not saved.`);

  saved.id = member.id;
  expect(member).toMatchObject({
    email: person.email,
    contact_number: person.contactNumber,
    membership: { package_name: PACKAGE_NAME, starts_on: today, ends_on: addDays(today, length - 1) },
  });
  await expect(page.getByText(member.account_number)).toBeVisible();
  await expect(page.getByText(formatDate(member.membership.ends_on))).toBeVisible();

  await page.getByRole('button', { name: 'Register another' }).click();
  await expect(page.getByLabel('Full name')).toHaveValue('');
});

test('the profile shows the saved member, membership and payment', async ({ page }) => {
  const member = await callApi('staff', `/members/${saved.id}`, memberSchema);
  const { items: payments } = await callApi('staff', `/payments?person_id=${saved.id}`, paymentPageSchema);
  const [payment] = payments;

  if (!payment) throw new Error('The payment was not saved.');

  await page.goto(`/members?q=${encodeURIComponent(person.name)}`);
  await page.getByRole('link', { name: person.name, exact: true }).first().click();

  await expect(page.getByRole('heading', { level: 1, name: person.name })).toBeVisible(SLOW);
  await expect(page.getByText(member.account_number)).toBeVisible();
  await expect(page.getByText(person.email)).toBeVisible();

  const history = page.getByRole('table', { name: 'Membership history' });
  await expect(history.getByRole('row').nth(1)).toContainText(PACKAGE_NAME);
  await expect(history.getByRole('row').nth(1)).toContainText(formatPeso(payment.amount));
  await expect(page.getByText('None yet')).toBeVisible();

  await page.getByRole('link', { name: 'Payments', exact: true }).last().click();
  const row = page.getByRole('table', { name: 'Payments' }).getByRole('row').nth(1);
  await expect(row).toContainText(payment.item_name, SLOW);
  await expect(row).toContainText(payment.received_by_name);
  await expect(row).toContainText('Cash');

  await page.getByRole('link', { name: 'Attendance', exact: true }).last().click();
  await expect(page.getByText('No visits yet')).toBeVisible(SLOW);
});

test('a check-in shows in the attendance and the overview', async ({ page }) => {
  const visit = await callApi('staff', '/visits', z.object({ id: z.uuid(), checked_in_at: z.string() }), {
    method: 'POST',
    data: { member_user_id: saved.id },
  });
  const time = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit' })
    .format(new Date(visit.checked_in_at))
    .replace(/\u202F/g, ' ');

  await page.goto(`/members/${saved.id}?tab=attendance`);
  const row = page.getByRole('table', { name: 'Visits' }).getByRole('row').nth(1);
  await expect(row).toContainText(formatDate(getToday()));
  await expect(row).toContainText(time);
  await expect(row).toContainText('Not checked out');
  await expect(row).toContainText('By name');

  await callApi('staff', `/visits/${visit.id}/check-out`, z.unknown(), { method: 'POST' });
  await page.reload();
  await expect(row).toBeVisible();
  await expect(row).not.toContainText('Not checked out');

  await page.getByRole('link', { name: 'Overview', exact: true }).click();
  await expect(page.getByText(new RegExp(`, ${time}$`))).toBeVisible(SLOW);
});

test('a taken contact number is refused, then new details are saved', async ({ page }) => {
  const taken = await callApi('member', '/users/me', z.object({ contact_number: z.string() }));
  const name = `${person.name} Edited`;

  await page.goto(`/members/${saved.id}`);
  await page.getByRole('button', { name: 'Edit details' }).click();

  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Contact number', { exact: true }).fill(taken.contact_number);
  await dialog.getByLabel('Full name').fill(name);
  await dialog.getByRole('button', { name: 'Save changes' }).click();

  await expect(dialog.getByText('Another account already uses this contact number.')).toBeVisible(SLOW);
  await expect(dialog.getByLabel('Full name')).toHaveValue(name);

  await dialog.getByLabel('Contact number', { exact: true }).fill(person.contactNumber);
  await dialog.getByLabel('Emergency contact name').fill('Test Emergency Edited');
  await dialog.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByText('Details saved')).toBeVisible(SLOW);
  await expect(dialog).toBeHidden();

  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  await expect(page.getByText('Test Emergency Edited')).toBeVisible();

  const member = await callApi('staff', `/members/${saved.id}`, editedMemberSchema);
  expect(member).toMatchObject({
    name,
    contact_number: person.contactNumber,
    emergency_contact_name: 'Test Emergency Edited',
  });
});

test('a reminder tells the result of each way, or why it was refused', async ({ page }) => {
  await page.goto(`/members/${saved.id}`);
  await page.getByRole('button', { name: 'Send reminder' }).click();

  const dialog = page.getByRole('alertdialog');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Send reminder' }).click();
  await dialog.getByRole('button', { name: 'Send reminder' }).click();

  const refusal = dialog.getByRole('alert');
  const result = page.getByText(/(In the app|Phone alert|Text|Email): /);
  await expect(refusal.or(result)).toBeVisible(SLOW);

  const hour = Number(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', hour: '2-digit', hour12: false }).format(new Date()),
  );

  if (hour < 8 || hour >= 20) await expect(refusal).toHaveText('Reminders can be sent only from 8 AM to 8 PM.');
});

test('a renewal starts the day after the current membership ends', async ({ page }) => {
  const { length } = await getPackage();
  const { membership } = await callApi('staff', `/members/${saved.id}`, memberSchema);
  const startsOn = addDays(membership.ends_on, 1);
  const endsOn = addDays(startsOn, length - 1);

  await page.goto(`/members/${saved.id}`);
  await page.getByRole('link', { name: 'Renew', exact: true }).click();
  await expect(page.getByLabel('Starts')).toHaveValue(startsOn, SLOW);

  await page.getByLabel('Starts').fill(membership.ends_on);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(/^Choose .* or later\.$/)).toBeVisible();

  await page.getByLabel('Starts').fill(startsOn);
  await choosePackage(page);
  await page.getByRole('radio', { name: 'GCash' }).click();
  await page.getByRole('button', { name: 'Record payment and renew' }).click();

  await expect(page.getByRole('heading', { name: /is renewed$/ })).toBeVisible(SLOW);
  await expect(page.getByText(new RegExp(formatDate(endsOn)))).toBeVisible();

  const { items } = await callApi('staff', `/members/${saved.id}/memberships`, membershipPageSchema);
  expect(items).toHaveLength(2);
  expect(items[0]).toMatchObject({ package_name: PACKAGE_NAME, starts_on: startsOn, ends_on: endsOn });

  await page.goto(`/members/${saved.id}`);
  await expect(
    page.getByRole('table', { name: 'Membership history' }).getByRole('row').filter({ hasText: 'Starts later' }),
  ).toHaveCount(1);
});
