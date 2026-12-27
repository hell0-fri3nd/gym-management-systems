import { expect, type Page, test } from '@playwright/test';
import { z } from 'zod';

import { callApi } from '../support/api';
import { createTestPerson } from '../support/people';

const accountSchema = z.object({
  id: z.string(),
  name: z.string(),
  contact_number: z.string(),
  email: z.string().nullable(),
  roles: z.array(z.string()),
  is_active: z.boolean(),
});
const accountsSchema = z.object({ items: z.array(accountSchema), total: z.number() });
const activitySchema = z.object({
  items: z.array(z.object({ action: z.string(), target_label: z.string().nullable() })),
});
const profileSchema = z.object({ id: z.string(), name: z.string(), contact_number: z.string() });

const findAccounts = async (text: string) =>
  (await callApi('admin', `/users?search=${encodeURIComponent(text)}`, accountsSchema)).items;

const search = async (page: Page, text: string) => {
  await page.goto('/staff-accounts');
  await page.getByLabel('Search a name or contact number').fill(text);
  await page.getByLabel('Search a name or contact number').press('Enter');
  await expect(page).toHaveURL(/[?&]q=/);
};

const fillPerson = async (page: Page, person: { name: string; contactNumber: string; email: string }) => {
  await page.getByLabel('Full name').fill(person.name);
  await page.getByLabel('Contact number', { exact: true }).fill(person.contactNumber);
  await page.getByLabel('Email (optional)').fill(person.email);
};

test('an account is created, found, edited, turned off, and written in the activity log', async ({ page }) => {
  test.slow();

  const person = createTestPerson('Coach');
  const newName = `${person.name} Edited`;

  await page.goto('/staff-accounts');
  await page.getByRole('button', { name: 'Add account' }).click();
  await fillPerson(page, person);
  await page.getByRole('checkbox', { name: /^Staff/ }).uncheck();
  await page.getByRole('checkbox', { name: /^Coach/ }).check();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText(`Account created for ${person.name}`)).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();

  const [created] = await findAccounts(person.contactNumber);
  expect(created).toMatchObject({
    name: person.name,
    contact_number: person.contactNumber,
    email: person.email,
    roles: ['coach'],
    is_active: true,
  });

  await search(page, person.contactNumber);
  const row = page.getByRole('row').filter({ hasText: person.name });
  await expect(row).toContainText('Coach');
  await expect(row).toContainText('No password yet');
  await expect(row).toContainText('Not yet');
  await expect(row).toContainText('Active');

  await row.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Full name').fill(newName);
  await page.getByRole('checkbox', { name: /^Staff/ }).check();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText(`${newName}'s account saved`)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('row').filter({ hasText: newName })).toContainText('Staff, Coach');

  const [edited] = await findAccounts(person.contactNumber);
  expect(edited?.name).toBe(newName);
  expect(edited?.roles.toSorted()).toEqual(['coach', 'staff']);

  await page.getByRole('button', { name: `Edit ${newName}` }).click();
  await page.getByRole('button', { name: 'Turn off account' }).click();
  await expect(page.getByText(`${newName}'s account turned off`)).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByText(`${newName}'s account turned on`)).toBeVisible();
  await expect(page.getByRole('row').filter({ hasText: newName })).toContainText('Active');
  await page.getByRole('button', { name: `Edit ${newName}` }).click();
  await page.getByRole('button', { name: 'Turn off account' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.reload();
  await expect(page.getByRole('row').filter({ hasText: newName })).toContainText('Turned off');
  expect((await findAccounts(person.contactNumber))[0]?.is_active).toBe(false);

  const me = await callApi('admin', '/users/me', profileSchema);
  const activity = await callApi('admin', `/audit-events?actor_id=${me.id}&action=user.create&size=100`, activitySchema);
  expect(activity.items.some(({ target_label }) => target_label === person.name)).toBe(true);

  await page.getByRole('link', { name: 'Activity log' }).click();
  await page.getByRole('navigation', { name: 'Filter the activity log' }).getByRole('link', { name: 'Accounts' }).click();
  await expect(page).toHaveURL(/type=accounts/);
  await page.getByLabel('Who').click();
  await page.getByRole('option', { name: me.name, exact: true }).first().click();
  await expect(page.getByLabel('Who')).toHaveText(me.name);
  await page.getByRole('button', { name: 'Show' }).click();
  await expect(page).toHaveURL(new RegExp(`actor=${me.id}`), { timeout: 20_000 });
  const log = page.getByRole('region', { name: 'Activity log' });
  await expect(log.getByRole('row').filter({ hasText: person.name }).filter({ hasText: 'Created an account' })).toHaveCount(1);
  await expect(log.getByRole('row').filter({ hasText: newName }).filter({ hasText: 'Account on: yes to no' }).first()).toBeVisible();
});

test('an account needs a full contact number and a role, and keeps what was typed', async ({ page }) => {
  await page.goto('/staff-accounts');
  await page.getByRole('button', { name: 'Add account' }).click();
  await page.getByLabel('Full name').fill('Test Not Saved');
  await page.getByLabel('Contact number', { exact: true }).fill('0917');
  await page.getByRole('checkbox', { name: /^Staff/ }).uncheck();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByText('Enter all 11 digits.')).toBeVisible();
  await expect(page.getByText('Choose at least one role.')).toBeVisible();
  await expect(page.getByLabel('Full name')).toHaveValue('Test Not Saved');

  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('a contact number of another account is refused by the API', async ({ page }) => {
  const person = createTestPerson('Refused');
  const me = await callApi('admin', '/users/me', profileSchema);

  await page.goto('/staff-accounts');
  await page.getByRole('button', { name: 'Add account' }).click();
  await fillPerson(page, { ...person, contactNumber: me.contact_number });
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByText('Another account already uses this contact number.')).toBeVisible();
  await expect(page.getByLabel('Full name')).toHaveValue(person.name);
  expect(await findAccounts(person.name)).toHaveLength(0);
});

test('Admins cannot turn themselves off or drop their own Admin role', async ({ page }) => {
  const me = await callApi('admin', '/users/me', profileSchema);

  await search(page, me.contact_number);
  await page.getByRole('row').filter({ hasText: me.name }).getByRole('button', { name: 'Edit' }).click();

  await expect(page.getByRole('button', { name: 'Turn off account' })).toBeDisabled();
  await expect(page.getByRole('checkbox', { name: /^Admin/ })).toBeDisabled();
  await expect(page.getByRole('checkbox', { name: /^Admin/ })).toBeChecked();
  await page.getByRole('button', { name: 'Cancel' }).click();
});

test('a search with no result says so', async ({ page }) => {
  await search(page, 'nobody has this name');

  await expect(page.getByText('No accounts match')).toBeVisible();
});

test('the activity log pages, filters by day, and refuses days in the wrong order', async ({ page }) => {
  await page.goto('/staff-accounts?tab=activity');
  await page.getByRole('link', { name: 'Next' }).click();
  await expect(page.getByText(/^Page 2 of \d+$/)).toBeVisible();

  await page.getByLabel('From').fill('2001-01-02');
  await page.getByLabel('To', { exact: true }).fill('2001-01-02');
  await page.getByRole('button', { name: 'Show' }).click();
  await expect(page.getByText('No activity matches')).toBeVisible();

  await page.getByLabel('To', { exact: true }).fill('2001-01-01');
  await page.getByRole('button', { name: 'Show' }).click();
  await expect(page.getByText('Choose a To day on or after the From day.')).toBeVisible();
});
