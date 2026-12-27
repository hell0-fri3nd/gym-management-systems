import { expect, test } from '@playwright/test';

import { TEST_ROLES } from '../../e2e/support/roles';
import { read, send } from '../support/client';
import { expectInvalid } from '../support/contract';

import { type OpeningHours, openingHoursSchema } from './schemas';

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7];
const TEST_HOLIDAY = '2199-12-31';

const FULL_WEEK = WEEKDAYS.map((weekday) => ({ weekday, opening_time: '06:00', closing_time: '22:00' }));

const changeMonday = (change: Record<string, unknown>) => ({
  week: FULL_WEEK.map((day) => (day.weekday === 1 ? { ...day, ...change } : day)),
});

const INVALID = [
  { title: 'a missing weekday', field: 'week', data: { week: FULL_WEEK.slice(1) } },
  { title: 'a weekday given twice', field: '', data: changeMonday({ weekday: 2 }) },
  { title: 'an eighth weekday', field: 'week.0.weekday', data: changeMonday({ weekday: 8 }) },
  { title: 'closing before opening', field: 'week.0', data: changeMonday({ closing_time: '05:00' }) },
  { title: 'an opening time alone', field: 'week.0', data: changeMonday({ closing_time: null }) },
  { title: 'a UTC offset', field: 'week.0.opening_time', data: changeMonday({ opening_time: '06:00:00+08:00' }) },
  {
    title: 'a holiday given twice',
    field: '',
    data: { week: FULL_WEEK, holidays: [{ holiday_date: TEST_HOLIDAY }, { holiday_date: TEST_HOLIDAY }] },
  },
  {
    title: 'a holiday that is no date',
    field: 'holidays.0.holiday_date',
    data: { week: FULL_WEEK, holidays: [{ holiday_date: '2199-02-30' }] },
  },
] as const;

const readHours = () => read('admin', 'GET', '/opening-hours', openingHoursSchema);

const replaceHours = (data: OpeningHours) => read('admin', 'PUT', '/opening-hours', openingHoursSchema, { data });

const readWithoutTestHoliday = async (): Promise<OpeningHours> => {
  const { week, holidays } = await readHours();

  return {
    week: WEEKDAYS.map(
      (weekday) => week.find((day) => day.weekday === weekday) ?? { weekday, opening_time: null, closing_time: null },
    ),
    holidays: holidays.filter(({ holiday_date: date }) => date !== TEST_HOLIDAY),
  };
};

TEST_ROLES.forEach((role) => {
  test(`${role} reads the opening hours`, async () => {
    const { week } = await read(role, 'GET', '/opening-hours', openingHoursSchema);
    const weekdays = week.map(({ weekday }) => weekday);

    expect(weekdays).toEqual([...new Set(weekdays)].sort());
  });
});

INVALID.forEach(({ title, field, data }) => {
  test(`opening hours with ${title} are refused and not saved`, async () => {
    const before = await readHours();
    const answer = await send('admin', 'PUT', '/opening-hours', { data });
    const after = await readHours();

    if (answer.status === 200) await replaceHours(before);

    expectInvalid(answer, field);
    expect(after).toEqual(before);
  });
});

test('an Admin replaces the hours: a holiday is added, then left out and deleted', async () => {
  const original = await readWithoutTestHoliday();
  const holiday = { holiday_date: TEST_HOLIDAY, opening_time: '08:00:00', closing_time: '12:00:00' };
  const changed = { week: original.week, holidays: [...original.holidays, holiday] };

  try {
    expect(await replaceHours(changed)).toEqual(changed);
    expect(await read('member', 'GET', '/opening-hours', openingHoursSchema)).toEqual(changed);
  } finally {
    await replaceHours(original);
  }

  expect(await readHours()).toEqual(original);
});
