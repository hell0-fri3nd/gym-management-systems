import { expect, type Page, test } from '@playwright/test';

import {
  addDays,
  cancelLeftover,
  closeTime,
  createOnce,
  getPerson,
  openTime,
  readAvailability,
  readPack,
  readSessionAt,
  readSlots,
  reserve,
  toClock,
  toDay,
  toMoment,
  toTimeLabel,
} from './coaching';

const openTimesDialog = async (page: Page) => {
  await page.getByRole('button', { name: 'Set available times' }).click();

  return page.getByRole('dialog', { name: 'Set available times' });
};

const chooseOnlyDay = async (page: Page, day: string) => {
  const dialog = page.getByRole('dialog', { name: 'Set available times' });

  for (const name of ['Mon', 'Tue', 'Wed']) await dialog.getByRole('button', { name, exact: true }).click();

  await dialog.getByRole('button', { name: day, exact: true }).click();
};

test('available times are saved, refused when they overlap, and removed', async ({ page }) => {
  const weekly = { weekday: 6, available_date: null, start_time: '02:00', end_time: '03:00', session_minutes: 60 };
  await closeTime(weekly);
  const before = await readAvailability();

  try {
    await page.goto('/schedule');
    const dialog = await openTimesDialog(page);
    await chooseOnlyDay(page, 'Sat');
    await dialog.getByLabel('From').fill('02:00');
    await dialog.getByLabel('To', { exact: true }).fill('03:00');
    await expect(dialog.getByText(/^This opens 1 session a week/)).toBeVisible();
    await dialog.getByRole('button', { name: 'Save times' }).click();

    await expect(page.getByText('Available times saved')).toBeVisible();
    await expect(dialog).toBeHidden();

    const saved = await readAvailability();
    expect(saved).toContainEqual(weekly);
    before.filter((time) => time.weekday).forEach((time) => expect(saved).toContainEqual(time));

    await page.reload();
    await openTimesDialog(page);
    await expect(dialog.getByText('Every Sat, 2:00 AM to 3:00 AM, 60 min each')).toBeVisible();

    await chooseOnlyDay(page, 'Sat');
    await dialog.getByLabel('From').fill('02:30');
    await dialog.getByLabel('To', { exact: true }).fill('04:00');
    await dialog.getByRole('button', { name: 'Save times' }).click();
    await expect(dialog.getByRole('alert')).toContainText('You are already open every Sat, 2:00 AM to 3:00 AM');
    await expect(dialog.getByLabel('From')).toHaveValue('02:30');

    await dialog.getByRole('button', { name: 'Remove every Sat, 2:00 AM to 3:00 AM' }).click();
    await expect(page.getByText('Available times removed')).toBeVisible();
    await expect(dialog.getByText('Every Sat, 2:00 AM to 3:00 AM, 60 min each')).toBeHidden();
    expect(await readAvailability()).not.toContainEqual(weekly);
  } finally {
    await closeTime(weekly);
  }
});

test('times that end before they start open no sessions', async ({ page }) => {
  await page.goto('/schedule');
  const dialog = await openTimesDialog(page);
  await dialog.getByLabel('From').fill('18:00');
  await dialog.getByLabel('To', { exact: true }).fill('15:00');
  await dialog.getByRole('button', { name: 'Save times' }).click();

  await expect(dialog.getByText(/^This opens no sessions yet/)).toBeVisible();
  await expect(dialog.getByText('Choose a time later than From.')).toBeVisible();
});

test('the week buttons open the week before and after', async ({ page }) => {
  await page.goto('/schedule?week=2027-03-03');
  await expect(page.getByRole('button', { name: /Mar 1 to Mar 7/ })).toBeVisible();

  await page.getByRole('link', { name: 'Next week' }).click();
  await expect(page).toHaveURL(/week=2027-03-08/);
  await expect(page.getByRole('button', { name: /Mar 8 to Mar 14/ })).toBeVisible();

  await page.getByRole('link', { name: 'Previous week' }).click();
  await expect(page).toHaveURL(/week=2027-03-01/);
});

test('a coach adds a session for a client and cancels it', async ({ page }) => {
  const day = addDays(3);
  const startsAt = toMoment(day, '03:00');
  const time = createOnce(day, '03:00', '04:00');
  const [member, pack] = await Promise.all([getPerson('member'), readPack()]);
  await cancelLeftover(startsAt);
  await openTime(time);

  try {
    await page.goto(`/schedule?week=${day}`);
    await page.getByRole('button', { name: /^Add a session, .*, 3:00 AM$/ }).click();

    const form = page.getByRole('dialog', { name: 'Add a session' });
    await form.getByRole('button', { name: 'Add session' }).click();
    await expect(form.getByText('Choose a client.')).toBeVisible();
    await expect(form.getByText('Enter the kind of session.')).toBeVisible();

    await form.getByLabel('Client').click();
    await page.getByRole('option', { name: new RegExp(`^${member.name}, \\d+ left$`) }).click();
    await form.getByLabel('Kind of session').fill('Test mobility');
    await form.getByRole('button', { name: 'Add session' }).click();
    await expect(page.getByText('Session added')).toBeVisible();

    const added = await readSessionAt('coach', startsAt);
    expect(added).toMatchObject({ coach_user_id: pack.coachId, type: 'Test mobility', status: 'scheduled' });

    await page.reload();
    await page.getByRole('button', { name: new RegExp(`${member.name}.*Test mobility.*3:00 AM`) }).click();
    const session = page.getByRole('dialog', { name: member.name });
    await expect(session.getByRole('button', { name: 'Mark done' })).toBeDisabled();
    await expect(session.getByRole('button', { name: 'Mark missed' })).toBeDisabled();
    await expect(session.getByText('You can mark it once it starts.')).toBeVisible();

    await session.getByRole('button', { name: 'Cancel session' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel session' }).click();
    await expect(page.getByText('Session cancelled')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('button', { name: /^Add a session, .*, 3:00 AM$/ })).toBeVisible();
    expect(await readSessionAt('coach', startsAt)).toMatchObject({ status: 'cancelled', is_returned: true });
  } finally {
    await cancelLeftover(startsAt);
    await closeTime(time);
  }
});

test('a coach marks a session done after it starts', async ({ page }) => {
  test.setTimeout(150_000);

  const startsAt = new Date(Math.ceil((Date.now() + 20_000) / 60_000) * 60_000);
  const endsAt = new Date(startsAt.getTime() + 15 * 60_000);
  const day = toDay(startsAt);

  if (toDay(endsAt) !== day) throw new Error('This test needs 20 minutes before midnight in Manila. Run it later.');

  const time = createOnce(day, toClock(startsAt), toClock(endsAt), 15);
  const member = await getPerson('member');
  const { coachId } = await readPack();
  await openTime(time);

  try {
    const slot = (await readSlots(coachId, day)).find(({ starts_at: start }) => Date.parse(start) === startsAt.getTime());

    test.skip(slot?.is_taken === true, 'The sample coach has a session right now. Run this again in 15 minutes.');

    const { id } = await reserve(startsAt);
    const booked = page.getByRole('button', { name: new RegExp(`${member.name}.*${toTimeLabel(startsAt)}`) });

    await expect(async () => {
      await page.goto(`/schedule?week=${day}`);
      await booked.click({ timeout: 5_000 });
      await expect(page.getByRole('button', { name: 'Mark done' })).toBeEnabled({ timeout: 2_000 });
    }).toPass({ timeout: 100_000, intervals: [3_000] });

    await page.getByRole('button', { name: 'Mark done' }).click();
    await expect(page.getByText('Session marked done')).toBeVisible();
    expect(await readSessionAt('coach', startsAt)).toMatchObject({ id, status: 'done' });

    await page.reload();
    await booked.click();
    await expect(page.getByRole('dialog', { name: member.name }).getByText('Done')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mark done' })).toHaveCount(0);
  } finally {
    await cancelLeftover(startsAt);
    await closeTime(time);
  }
});
