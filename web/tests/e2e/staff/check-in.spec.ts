import { expect, type Page, test } from '@playwright/test';
import { z } from 'zod';

import { callApi } from '../support/api';
import { createTestPerson } from '../support/people';
import { chooseTestDayPass, findRow, findVisits, listPaymentsOf, registerMember } from './attendance';

const WAITING = 'Waiting for you';

const search = async (page: Page, name: string) => {
  await page.goto('/check-in');
  await page.getByRole('searchbox', { name: /^Name, contact number/ }).fill(name);
  await expect(page.getByText('1 member found. Check who it is first.')).toBeVisible();
};

const getMatch = (page: Page, name: string) =>
  page.getByRole('tabpanel').getByRole('listitem').filter({ hasText: name });

const sendForm = (person: { name: string; email: string }) =>
  callApi('staff', '/public/visits', z.unknown(), {
    method: 'POST',
    data: { email: person.email, name: person.name, contact_number: null, has_consented: true },
  });

test('a search without a match says so and can be cleared', async ({ page }) => {
  await page.goto('/check-in');
  const input = page.getByRole('searchbox', { name: /^Name, contact number/ });

  await input.fill('zzzz nobody has this name');
  await expect(page.getByText('Nobody matches that search')).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(input).toHaveValue('');
});

test('Open QR screen opens the QR', async ({ page }) => {
  await page.goto('/check-in');
  await page.getByRole('link', { name: 'Open QR screen' }).click();

  await expect(page).toHaveURL(/\/qr$/);
});

test('a member is found by name, checked in, undone, and checked out', async ({ page }) => {
  test.slow();
  const { name } = await registerMember('Desk');

  await search(page, name);
  await getMatch(page, name).getByRole('button', { name: 'Check in' }).click();
  await expect(page.getByRole('heading', { name: /^Checked in at/ })).toBeVisible();
  expect(await findVisits('done_today', name)).toMatchObject([{ state: 'checked_in', method: 'staff' }]);

  await page.getByRole('button', { name: 'Undo check-in' }).click();
  await expect(page.getByText('Check-in undone', { exact: true })).toBeVisible();
  expect(await findVisits('done_today', name)).toEqual([]);

  await search(page, name);
  await getMatch(page, name).getByRole('button', { name: 'Check in' }).click();
  await expect(page.getByRole('heading', { name: /^Checked in at/ })).toBeVisible();
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  await expect(findRow(page, 'Done today', name)).toBeVisible();

  await search(page, name);
  await getMatch(page, name).getByRole('button', { name: 'Check in' }).click();
  await expect(page.getByRole('heading', { name: /^Already checked in at/ })).toBeVisible();
  await page.getByRole('button', { name: 'Check out' }).click();
  await expect(page.getByText(`${name} checked out`)).toBeVisible();
  expect(await findVisits('done_today', name)).toMatchObject([{ state: 'checked_out' }]);

  await search(page, name);
  await getMatch(page, name).getByRole('button', { name: 'Check in' }).click();
  await expect(page.getByText(/^Two check-ins within two hours/)).toBeVisible();
  await page.getByRole('button', { name: "Don't check in" }).click();
  expect(await findVisits('done_today', name)).toHaveLength(1);
});

test('a member whose membership ended comes in only with a paid day pass', async ({ page }) => {
  const { id, name } = await registerMember('Ended', { hasEnded: true });

  await search(page, name);
  await expect(getMatch(page, name).getByRole('link', { name: 'Renew' })).toHaveAttribute(
    'href',
    `/members/${id}/renew`,
  );
  await getMatch(page, name).getByRole('button', { name }).click();
  await expect(page.getByRole('heading', { name: 'Not checked in' })).toBeVisible();
  expect(await findVisits('done_today', name)).toEqual([]);

  await page.getByRole('button', { name: 'Day pass', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: `Day pass for ${name}` });
  await chooseTestDayPass(dialog);
  await dialog.getByRole('button', { name: 'Back' }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: 'Day pass', exact: true }).click();
  await chooseTestDayPass(dialog);
  await dialog.getByRole('button', { name: 'Record ₱150 and check in' }).click();
  await expect(page.getByText('Payment recorded', { exact: true })).toBeVisible();
  await expect(dialog).toBeHidden();

  const [visit] = await findVisits('done_today', name);
  expect(visit?.state).toBe('checked_in');
  const dayPasses = (await listPaymentsOf(id)).filter(({ amount }) => amount === 150);
  expect(dayPasses.map((payment) => payment.id)).toEqual([visit?.payment_id]);

  await callApi('staff', `/visits/${visit?.id}/check-out`, z.unknown(), { method: 'POST' });
});

test('a form with another name waits until staff say who it is', async ({ page }) => {
  const member = await registerMember('Owner');
  const typed = createTestPerson('Stranger').name;

  await sendForm({ name: typed, email: member.email });
  await page.goto('/check-in');
  await expect(findRow(page, WAITING, typed)).toContainText(`Typed with ${member.name}'s email`);
  await findRow(page, WAITING, typed).getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByRole('heading', { name: "Name doesn't match the account" })).toBeVisible();
  await page.getByRole('button', { name: "Don't check in" }).click();
  await expect(page.getByText(`${typed} not checked in`)).toBeVisible();
  expect(await findVisits('waiting', typed)).toEqual([]);

  await sendForm({ name: typed, email: member.email });
  await page.reload();
  await findRow(page, WAITING, typed).getByRole('button', { name: 'Check', exact: true }).click();
  await page.getByRole('button', { name: `Check in ${member.name}` }).click();
  await expect(page.getByRole('heading', { name: /^Checked in at/ })).toBeVisible();

  const [visit] = await findVisits('done_today', member.name);
  expect(visit).toMatchObject({ state: 'checked_in', person: { id: member.id } });
  await callApi('staff', `/visits/${visit?.id}/check-out`, z.unknown(), { method: 'POST' });
});

test('a waiting guest is removed only after a confirmation', async ({ page }) => {
  const guest = createTestPerson('Removed');

  await sendForm(guest);
  await page.goto('/check-in');
  const row = findRow(page, WAITING, guest.name);
  const dialog = page.getByRole('alertdialog', { name: `Remove ${guest.name} from the waiting list?` });

  await row.getByRole('button', { name: `Remove ${guest.name}` }).click();
  await dialog.getByRole('button', { name: 'Keep waiting' }).click();
  await expect(row).toBeVisible();
  expect(await findVisits('waiting', guest.name)).toHaveLength(1);

  await row.getByRole('button', { name: `Remove ${guest.name}` }).click();
  await dialog.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByText(`${guest.name} removed`)).toBeVisible();
  await expect(row).toHaveCount(0);
  expect(await findVisits('waiting', guest.name)).toEqual([]);
});
