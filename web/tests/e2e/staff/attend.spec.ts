import { type Browser, expect, type Page, test } from '@playwright/test';
import { QRCodeSVG } from 'qrcode.react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { z } from 'zod';

import { callApi } from '../support/api';
import { createTestPerson } from '../support/people';
import { chooseTestDayPass, findRow, findVisits, registerMember } from './attendance';

const WAITING = 'Waiting for you';
const OLD_CODE = 'oldcode00001';

const openPhone = async (browser: Browser): Promise<Page> => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });

  return context.newPage();
};

const fetchQrCode = async (page: Page): Promise<string> => {
  const answer = await page.request.get('/qr/code');

  return z.object({ code: z.string() }).parse(await answer.json()).code;
};

const readQrCode = async (screen: Page): Promise<string> => {
  await screen.goto('/qr');
  const image = screen.getByRole('img', { name: /^QR code that opens / });

  await expect(image).toBeVisible();

  return fetchQrCode(screen);
};

const drawQr = (address: string): string => {
  const drawing = renderToStaticMarkup(createElement(QRCodeSVG, { value: address, level: 'M' }));

  return [...drawing.matchAll(/ d="([^"]+)"/g)].at(-1)?.[1] ?? '';
};

const sendForm = async (phone: Page, { name, email }: { name: string; email: string }) => {
  await phone.goto(`/attend?qr=${await fetchQrCode(phone)}`);
  await phone.getByLabel('Email').fill(email);
  await phone.getByLabel('Full name').fill(name);
  await phone.getByRole('checkbox', { name: /privacy notice/ }).check();
  await phone.getByRole('button', { name: 'Check in' }).click();
};

test('anyone opens the QR screen without signing in', async ({ browser, baseURL }) => {
  const phone = await openPhone(browser);
  const code = await readQrCode(phone);
  const image = phone.getByRole('img', { name: `QR code that opens ${baseURL}/attend` });

  await expect(image.locator('path').last()).toHaveAttribute('d', drawQr(`${baseURL}/attend?qr=${code}`));
  await phone.context().close();
});

test('the QR changes by itself, and says when it lost its connection', async ({ page, baseURL }) => {
  await page.clock.install();
  await readQrCode(page);
  const drawing = page.getByRole('img', { name: `QR code that opens ${baseURL}/attend` }).locator('path').last();
  const changesAt = new Date(Date.now() + 120_000).toISOString();

  await page.route('**/qr/code', (route) =>
    route.fulfill({ json: { code: 'nextcode0001', changes_at: changesAt, seconds_left: 120 } }),
  );
  await page.clock.fastForward(121_000);
  await expect(drawing).toHaveAttribute('d', drawQr(`${baseURL}/attend?qr=nextcode0001`));

  await page.route('**/qr/code', (route) => route.abort());
  await page.clock.fastForward(121_000);
  await expect(page.getByText('No connection. Trying again.')).toBeVisible();
  await expect(drawing).toBeVisible();

  await page.unroute('**/qr/code');
  await page.clock.fastForward(6_000);
  await expect(page.getByText('No connection. Trying again.')).toBeHidden();
});

test('the attendance form opens only from the QR', async ({ browser }) => {
  const phone = await openPhone(browser);

  await phone.goto('/attend');
  await expect(phone.getByRole('heading', { name: 'Scan the gym’s QR to check in' })).toBeVisible();
  await expect(phone.getByLabel('Email')).toBeHidden();

  await phone.goto(`/attend?qr=${OLD_CODE}`);
  await expect(phone.getByRole('heading', { name: 'This QR code is wrong or too old' })).toBeVisible();
  await expect(phone.getByLabel('Email')).toBeHidden();

  await phone.goto(`/attend?qr=${await fetchQrCode(phone)}`);
  await expect(phone.getByRole('heading', { name: 'Check in', exact: true })).toBeVisible();
  await phone.context().close();
});

test('the attendance form refuses missing details and keeps what was typed', async ({ browser }) => {
  const phone = await openPhone(browser);
  const { name } = createTestPerson('Unsent');

  await phone.goto(`/attend?qr=${await fetchQrCode(phone)}`);
  await phone.getByLabel('Full name').fill(name);
  await phone.getByRole('button', { name: 'Check in' }).click();

  await expect(phone.getByText('Enter your full email, like name@example.com.')).toBeVisible();
  await expect(phone.getByText('Tick the box to agree before you check in.')).toBeVisible();
  await expect(phone.getByLabel('Email')).toBeFocused();
  await expect(phone.getByLabel('Full name')).toHaveValue(name);
  expect(await findVisits('waiting', name)).toEqual([]);
  await phone.context().close();
});

test('a guest waits, pays at the desk, comes in, and leaves through the desk', async ({ browser, page }) => {
  test.slow();
  const phone = await openPhone(browser);
  const guest = createTestPerson('Phone');

  await sendForm(phone, guest);
  await expect(phone.getByRole('heading', { name: 'Show this screen at the desk' })).toBeVisible();
  const cookie = (await phone.context().cookies(phone.url())).find(({ name }) => name === 'visit_code');
  expect(cookie).toMatchObject({ httpOnly: true, path: '/attend' });
  expect(await findVisits('waiting', guest.name)).toMatchObject([{ method: 'qr_form', person: { type: 'guest' } }]);

  await page.goto('/check-in');
  await findRow(page, WAITING, guest.name)
    .getByRole('button', { name: /^Record .+ and check in$/ })
    .click();
  const dialog = page.getByRole('dialog', { name: `Day pass for ${guest.name}` });
  await chooseTestDayPass(dialog);
  await dialog.getByRole('button', { name: 'Record ₱150 and check in' }).click();
  await expect(page.getByText('Payment recorded', { exact: true })).toBeVisible();

  await phone.reload();
  await expect(phone.getByRole('heading', { name: 'You’re checked in' })).toBeVisible();
  await phone.getByRole('button', { name: 'Check out' }).click();
  await expect(phone.getByRole('heading', { name: 'Stop at the desk on your way out' })).toBeVisible();
  expect(await findVisits('waiting', guest.name)).toMatchObject([{ state: 'waiting_to_leave' }]);

  await page.reload();
  await findRow(page, WAITING, guest.name).getByRole('button', { name: 'Check out' }).click();
  await expect(page.getByText(`${guest.name} checked out`)).toBeVisible();
  expect(await findVisits('done_today', guest.name)).toMatchObject([{ state: 'checked_out' }]);

  await phone.goto(`/attend?qr=${await fetchQrCode(phone)}`);
  await expect(phone.getByRole('heading', { name: 'Check in', exact: true })).toBeVisible();
  await phone.context().close();
});

test('a member who scans the QR comes in and leaves with the form alone', async ({ browser }) => {
  const phone = await openPhone(browser);
  const member = await registerMember('Phone');

  await sendForm(phone, member);
  await expect(phone.getByRole('heading', { name: 'You’re checked in' })).toBeVisible();
  expect(await findVisits('done_today', member.name)).toMatchObject([
    { state: 'checked_in', method: 'qr_form', person: { id: member.id } },
  ]);

  await phone.reload();
  await phone.getByRole('button', { name: 'Check out' }).click();
  await expect(phone.getByRole('heading', { name: 'You’re checked out' })).toBeVisible();
  expect(await findVisits('done_today', member.name)).toMatchObject([{ state: 'checked_out' }]);

  await phone.reload();
  await expect(phone.getByRole('heading', { name: 'Check in', exact: true })).toBeVisible();
  await phone.context().close();
});

test('a phone can be handed to someone else without ending the visit', async ({ browser }) => {
  const phone = await openPhone(browser);
  const member = await registerMember('Shared');

  await sendForm(phone, member);
  await expect(phone.getByRole('heading', { name: 'You’re checked in' })).toBeVisible();
  await phone.reload();
  await phone.getByRole('button', { name: 'Check in someone else' }).click();
  await expect(phone.getByLabel('Email')).toHaveValue('');
  const [visit] = await findVisits('done_today', member.name);
  expect(visit?.state).toBe('checked_in');

  await callApi('staff', `/visits/${visit?.id}/check-out`, z.unknown(), { method: 'POST' });
  await phone.context().close();
});

test('the desk and the phone follow each other without a reload', async ({ browser, page }) => {
  test.slow();
  const phone = await openPhone(browser);
  const guest = createTestPerson('Live');

  await page.goto('/check-in');
  await expect(page.getByRole('heading', { name: WAITING })).toBeVisible();
  await sendForm(phone, guest);
  await expect(phone.getByRole('heading', { name: 'Show this screen at the desk' })).toBeVisible();

  await findRow(page, WAITING, guest.name)
    .getByRole('button', { name: /^Record .+ and check in$/ })
    .click();
  const dialog = page.getByRole('dialog', { name: `Day pass for ${guest.name}` });
  await chooseTestDayPass(dialog);
  await dialog.getByRole('button', { name: 'Record ₱150 and check in' }).click();
  await expect(phone.getByRole('heading', { name: 'You’re checked in' })).toBeVisible({ timeout: 15_000 });

  const [visit] = await findVisits('done_today', guest.name);
  await callApi('staff', `/visits/${visit?.id}/check-out`, z.unknown(), { method: 'POST' });
  await phone.context().close();
});
