import { expect, test } from '@playwright/test';
import { z } from 'zod';

import {
  addDays,
  cancelLeftover,
  closeTime,
  createOnce,
  openTime,
  readPack,
  readSessionAt,
  readSlots,
  reserve,
  toClock,
  toDay,
  toMoment,
  toTimeLabel,
} from '../coach/coaching';
import { callApi } from '../support/api';

const coachPageSchema = z.object({ items: z.array(z.object({ id: z.uuid(), name: z.string() })) });

test('the coaches and the sessions left are the saved ones', async ({ page }) => {
  const { coachId } = await readPack();
  const { items: coaches } = await callApi('member', '/coaches?size=100', coachPageSchema);

  await page.goto('/coaching');
  await expect(page.getByText(/^\d+ sessions? left of \d+, with /)).toBeVisible();
  await expect(page.getByRole('radio')).toHaveCount(coaches.length);
  await expect(page.locator(`[id="${coachId}"]`)).toBeChecked();
  await expect(page.getByText('Sample data')).toHaveCount(0);
});

test('a member books a session and cancels it in time', async ({ page }) => {
  const day = addDays(3);
  const startsAt = toMoment(day, '04:00');
  const time = createOnce(day, '04:00', '05:00');
  await cancelLeftover(startsAt);
  await openTime(time);

  try {
    const { coachId } = await readPack();
    await page.goto(`/coaching?coach=${coachId}`);
    await page
      .getByRole('group', { name: 'Day' })
      .getByRole('button', { name: new RegExp(`${Number(day.slice(8))}$`) })
      .first()
      .click();
    await expect(page).toHaveURL(new RegExp(`day=${day}`));

    await page.getByRole('button', { name: '4:00 AM', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Reserve this session?' });
    await expect(dialog.getByText(/^You can cancel up to 12 hours before/)).toBeVisible();
    await dialog.getByRole('button', { name: 'Reserve' }).click();
    await expect(page.getByText('Session booked')).toBeVisible();
    expect(await readSessionAt('member', startsAt)).toMatchObject({ coach_user_id: coachId, status: 'scheduled' });

    await page.reload();
    await expect(page.getByRole('button', { name: /^4:00 AM ?, already taken$/ })).toBeDisabled();

    await page.getByRole('link', { name: 'My sessions' }).click();
    await page.getByRole('button', { name: /^Cancel .*, 4:00 AM$/ }).click();
    const confirm = page.getByRole('alertdialog');
    await expect(confirm.getByText(/so you get the session back/)).toBeVisible();
    await confirm.getByRole('button', { name: 'Cancel session' }).click();

    await expect(page.getByText('You got the session back.')).toBeVisible();
    await expect(page.getByRole('button', { name: /^Cancel .*, 4:00 AM$/ })).toHaveCount(0);
    await expect(page.getByRole('row', { name: /4:00 AM.*Cancelled, given back/ }).first()).toBeVisible();
    expect(await readSessionAt('member', startsAt)).toMatchObject({ status: 'cancelled', is_returned: true });
  } finally {
    await cancelLeftover(startsAt);
    await closeTime(time);
  }
});

test('a time someone just took is refused with the reason', async ({ page }) => {
  const day = addDays(3);
  const startsAt = toMoment(day, '05:00');
  const time = createOnce(day, '05:00', '06:00');
  await cancelLeftover(startsAt);
  await openTime(time);

  try {
    const { coachId } = await readPack();
    await page.goto(`/coaching?coach=${coachId}&day=${day}`);
    await page.getByRole('button', { name: '5:00 AM', exact: true }).click();
    await reserve(startsAt);

    const dialog = page.getByRole('dialog', { name: 'Reserve this session?' });
    await dialog.getByRole('button', { name: 'Reserve' }).click();

    await expect(dialog.getByRole('alert')).toHaveText('Someone already took this time. Pick another one.');
    await expect(page.getByText('Session booked')).toHaveCount(0);
  } finally {
    await cancelLeftover(startsAt);
    await closeTime(time);
  }
});

test('a time less than 12 hours away warns that a cancelled session counts as used', async ({ page }) => {
  const startsAt = new Date(Math.ceil(Date.now() / 3_600_000) * 3_600_000 + 2 * 3_600_000);
  const endsAt = new Date(startsAt.getTime() + 30 * 60_000);
  const day = toDay(startsAt);
  const time = createOnce(day, toClock(startsAt), toClock(endsAt), 30);
  await openTime(time);

  try {
    const { coachId } = await readPack();
    expect((await readSlots(coachId, day)).some((slot) => Date.parse(slot.starts_at) === startsAt.getTime())).toBe(true);

    await page.goto(`/coaching?coach=${coachId}&day=${day}`);
    await page.getByRole('button', { name: toTimeLabel(startsAt), exact: true }).click();

    await expect(page.getByRole('dialog').getByText(/less than 12 hours.*counts as used/)).toBeVisible();
  } finally {
    await closeTime(time);
  }
});
