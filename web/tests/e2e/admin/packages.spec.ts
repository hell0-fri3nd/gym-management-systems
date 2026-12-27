import { expect, type Page, test } from '@playwright/test';
import { z } from 'zod';

import { formatPeso } from '../../../lib/format';
import { callApi } from '../support/api';
import { getAccount } from '../support/env';
import { createTestPerson } from '../support/people';

const packageSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  kind: z.string(),
  length: z.number(),
  price: z.string(),
  is_on_sale: z.boolean(),
});
const pageSchema = z.object({ items: z.array(packageSchema) });

const listPackages = async () =>
  (await callApi('admin', '/packages?size=100&sort=-created_at', pageSchema)).items;

const updatePackage = (id: string, change: Record<string, unknown>) =>
  callApi('admin', `/packages/${id}`, packageSchema, {
    method: 'PATCH',
    data: { ...change, password: getAccount('admin').password },
  });

const getRow = (page: Page, name: string) =>
  page.getByRole('row').filter({ has: page.getByRole('cell', { name, exact: true }) });

const openAddForm = async (page: Page) => {
  await page.goto('/packages');
  await page.getByRole('button', { name: 'Add package' }).click();

  return page.getByRole('dialog', { name: 'Add a package' });
};

test('the list shows the packages that are really saved', async ({ page }) => {
  const saved = (await listPackages()).filter(({ name }) => /^Test (Day Pass|Monthly|Coaching 10)$/.test(name));
  expect(saved, 'Run the data setup first: npx playwright test --project=data').toHaveLength(3);

  await page.goto('/packages');

  for (const { name, price, is_on_sale: isOnSale } of saved) {
    const row = getRow(page, name);
    await expect(row.getByRole('cell', { name: formatPeso(price), exact: true })).toBeVisible();
    await expect(row).toContainText(isOnSale ? 'On sale' : 'Hidden');
  }
});

test('the kind decides how the length is counted', async ({ page }) => {
  const form = await openAddForm(page);

  await form.getByLabel('Kind').click();
  await page.getByRole('option', { name: 'Coaching' }).click();
  await expect(form.getByLabel('Length in sessions')).toBeEditable();

  await form.getByLabel('Kind').click();
  await page.getByRole('option', { name: 'Day pass' }).click();
  await expect(form.getByLabel('Length in days')).toHaveValue('1');
  await expect(form.getByLabel('Length in days')).not.toBeEditable();

  await form.getByRole('button', { name: 'Cancel' }).click();
  await expect(form).toBeHidden();
});

test('an empty form is refused', async ({ page }) => {
  const form = await openAddForm(page);
  await form.getByRole('button', { name: 'Add package' }).click();

  await expect(form.getByText('Enter a name.')).toBeVisible();
  await expect(form.getByText('Enter a price, like 1,500.')).toBeVisible();
  await expect(form.getByText('Enter your password.')).toBeVisible();
});

test('a package is added, changed, refused a taken name, and hidden', async ({ page }) => {
  const { password } = getAccount('admin');
  const { name } = createTestPerson('Package');
  const takenName = `${name} taken`;
  const findSaved = async () => (await listPackages()).find((item) => item.name === name);

  try {
    const addForm = await openAddForm(page);
    await addForm.getByLabel('Name').fill(name);
    await addForm.getByLabel('Kind').click();
    await page.getByRole('option', { name: 'Coaching' }).click();
    await addForm.getByLabel('Length in sessions').fill('5');
    await addForm.getByLabel('Price').fill('2,000.50');
    await addForm.getByLabel('On sale at the front desk').click();
    await addForm.getByLabel('Your password').fill(password);
    await addForm.getByRole('button', { name: 'Add package' }).click();

    await expect(page.getByText(`${name} added`)).toBeVisible();
    await expect(addForm).toBeHidden();
    await page.reload();
    await expect(getRow(page, name)).toContainText('5 sessions');
    await expect(getRow(page, name)).toContainText('₱2,000.50');
    await expect(getRow(page, name)).toContainText('On sale');

    const added = await findSaved();
    expect(added).toMatchObject({ kind: 'coaching', length: 5, is_on_sale: true });
    expect(Number(added?.price)).toBe(2000.5);

    await getRow(page, name).getByRole('button', { name: 'Edit' }).click();
    const editForm = page.getByRole('dialog', { name: `Edit ${name}` });
    await editForm.getByLabel('Price').fill('1800');
    await expect(editForm.getByText('The price goes from ₱2,000.50 to ₱1,800.')).toBeVisible();
    await editForm.getByLabel('On sale at the front desk').click();
    await editForm.getByLabel('Your password').fill(password);
    await editForm.getByRole('button', { name: 'Save changes' }).click();

    await expect(page.getByText(`${name} saved`)).toBeVisible();
    await page.reload();
    await expect(getRow(page, name)).toContainText('₱1,800');
    await expect(getRow(page, name)).toContainText('Hidden');
    const changed = await findSaved();
    expect(changed).toMatchObject({ is_on_sale: false });
    expect(Number(changed?.price)).toBe(1800);

    const refusedForm = await openAddForm(page);
    await updatePackage(z.string().parse(changed?.id), { name: takenName });
    await refusedForm.getByLabel('Name').fill(takenName);
    await refusedForm.getByLabel('Length in days').fill('30');
    await refusedForm.getByLabel('Price').fill('999');
    await refusedForm.getByLabel('Your password').fill(password);
    await refusedForm.getByRole('button', { name: 'Add package' }).click();

    await expect(refusedForm.getByRole('alert')).toHaveText('Another package has this name.');
    await expect(refusedForm.getByLabel('Price')).toHaveValue('999');
    expect((await listPackages()).filter((item) => item.name === takenName)).toHaveLength(1);
  } finally {
    const left = (await listPackages()).filter((item) => item.name.startsWith(name) && item.is_on_sale);

    for (const { id } of left) await updatePackage(id, { is_on_sale: false });
  }
});
