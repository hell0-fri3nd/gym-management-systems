import { expect, test } from '@playwright/test';

import { getGymToday } from '../../../lib/clock';
import { read } from '../support/client';

import { registerMember, toGuest } from './people';
import { findOnlyVisitOf, sendFormAtGym } from './phone';
import { gymStatusSchema, openingHoursSchema } from './schemas';
import { undoOpenVisits } from './visits';

const readStatus = () => read('nobody', 'GET', '/public/gym-status', gymStatusSchema);

const toHours = (opening: string | null, closing: string | null): number[] => {
  if (!opening || !closing) return [];

  const first = Number(opening.slice(0, 2));
  const last = Number(closing.slice(0, 2)) - (closing.slice(3, 5) === '00' ? 1 : 0);

  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
};

test('anyone reads how busy the gym is, in words and never as a count', async () => {
  const status = await readStatus();

  expect(status.busyness === null).toBe(!status.is_open);
  expect(status.peak_hours.map(({ weekday }) => weekday)).toEqual([1, 2, 3, 4, 5, 6, 7]);
});

test('the busiest hour of a weekday is level 10, and a weekday without visits is flat', async () => {
  const { peak_hours: days } = await readStatus();

  days.forEach(({ busiest_hour: busiest, quietest_hour: quietest, hours }) => {
    const levels = hours.map(({ level }) => level);
    const busiestLevel = hours.find(({ hour }) => hour === busiest)?.level;
    const quietestLevel = hours.find(({ hour }) => hour === quietest)?.level;

    expect(busiest === null).toBe(quietest === null);
    expect(levels.every((level) => level === 0)).toBe(busiest === null);
    expect(busiestLevel).toBe(busiest === null ? undefined : 10);
    expect(quietestLevel).toBe(quietest === null ? undefined : Math.min(...levels));
  });
});

test('the status follows the opening hours, and a holiday wins over its weekday', async () => {
  const { week, holidays } = await read('admin', 'GET', '/opening-hours', openingHoursSchema);
  const status = await readStatus();
  const today = getGymToday();
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay() || 7;
  const hoursToday =
    holidays.find(({ holiday_date: date }) => date === today) ?? week.find((day) => day.weekday === weekday);

  expect(status.opening_time).toBe(hoursToday?.opening_time ?? null);
  expect(status.closing_time).toBe(hoursToday?.closing_time ?? null);

  status.peak_hours.forEach((day) => {
    const usual = week.find((hours) => hours.weekday === day.weekday);
    const expected = toHours(usual?.opening_time ?? null, usual?.closing_time ?? null);

    expect(day.hours.map(({ hour }) => hour)).toEqual(expected);
  });
});

test('the last of the 24 hours is this one, above 0 with someone in', async () => {
  const member = await registerMember('Today Bar');

  await sendFormAtGym(toGuest(member));
  await findOnlyVisitOf(member.email);

  const hour = new Date(Date.now() + 8 * 3_600_000).getUTCHours();
  const { last_24_hours: hours } = await readStatus();

  expect(hours.map((item) => item.hour)).toEqual(Array.from({ length: 24 }, (_, index) => (hour + 1 + index) % 24));
  expect(hours.at(-1)?.level).toBeGreaterThan(0);
  await undoOpenVisits();
});
