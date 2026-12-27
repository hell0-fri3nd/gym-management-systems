import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { toClock, toDay } from '../coaching/clock';
import { clearSales, createPackage, readPerson, registerMember } from '../coaching/desk';
import { read, send } from '../support/client';
import { expectInvalid } from '../support/contract';

import { readCsv } from './figures';
import { attendanceReportSchema } from './schemas';

const HEADER = ['Date', 'Check-in', 'Check-out', 'Name', 'Person', 'Method', 'Handled by'];

const visitSchema = z.object({ id: z.uuid(), checked_in_at: z.iso.datetime() });

const readAttendance = (query = '') => read('admin', 'GET', `/reports/attendance${query}`, attendanceReportSchema);

test.afterAll(clearSales);

test('a member checked in by staff is counted and in the file of that day and month', async () => {
  const staff = await readPerson('staff');
  const { id: packageId } = await createPackage({ kind: 'membership', length: 30 });
  const member = await registerMember({ packageId });
  const visit = await read('staff', 'POST', '/visits', visitSchema, {
    status: 201,
    data: { member_user_id: member.id },
  });

  try {
    const checkedInAt = new Date(visit.checked_in_at);
    const day = toDay(checkedInAt);
    const row = [day, toClock(checkedInAt), '', member.name, 'member', 'staff', staff.name];
    const ofDay = await readCsv('attendance', { period: 'day', day });
    const ofMonth = await readCsv('attendance', { period: 'month', day });
    const report = await readAttendance(`?period=day&day=${day}`);

    expect(ofDay[0]).toEqual(HEADER);
    expect(ofDay.filter((cells) => cells[3] === member.name)).toEqual([row]);
    expect(ofMonth.filter((cells) => cells[3] === member.name)).toEqual([row]);
    expect(report).toMatchObject({ period: 'day', starts_on: day, ends_on: day });
    expect(report.days).toEqual([{ day, check_ins: report.check_ins, walk_ins: report.walk_ins }]);
    expect(report.check_ins_per_day).toBe(report.check_ins);
    expect(report.members_who_came).toBeGreaterThanOrEqual(1);
    expect(report.inactive_members.map(({ member_id: id }) => id)).not.toContain(member.id);
  } finally {
    await send('staff', 'POST', `/visits/${visit.id}/undo`);
  }
});

test('an undone visit is not counted', async () => {
  const { id: packageId } = await createPackage({ kind: 'membership', length: 30 });
  const member = await registerMember({ packageId });
  const visit = await read('staff', 'POST', '/visits', visitSchema, {
    status: 201,
    data: { member_user_id: member.id },
  });
  await read('staff', 'POST', `/visits/${visit.id}/undo`, z.unknown());

  const rows = await readCsv('attendance', { period: 'day', day: toDay(new Date(visit.checked_in_at)) });
  expect(rows.map((cells) => cells[3])).not.toContain(member.name);
});

test('this month is the default, and its days add up to the totals', async () => {
  const before = toDay(new Date());
  const report = await readAttendance();
  const after = toDay(new Date());
  const { days, busy_hours: hours, busiest } = report;

  expect(report.period).toBe('month');
  expect([before, after]).toContain(days.at(-1)?.day);
  expect(report.starts_on).toBe(days[0].day);
  expect(days.reduce((sum, day) => sum + day.check_ins, 0)).toBe(report.check_ins);
  expect(days.reduce((sum, day) => sum + day.walk_ins, 0)).toBe(report.walk_ins);
  expect(report.members_who_came).toBeLessThanOrEqual(report.check_ins - report.walk_ins);
  expect(busiest?.average_check_ins ?? 0).toBe(Math.max(0, ...hours.map((hour) => hour.average_check_ins)));
});

test('a month without visits is zero on each of its days, and its file has only the header', async () => {
  const report = await readAttendance('?period=month&day=2020-02-15');

  expect(report).toMatchObject({
    period: 'month',
    starts_on: '2020-02-01',
    ends_on: '2020-02-29',
    check_ins: 0,
    check_ins_per_day: 0,
    walk_ins: 0,
    members_who_came: 0,
    busy_hours: [],
    busiest: null,
  });
  expect(report.days).toHaveLength(29);
  expect(report.days[28]).toEqual({ day: '2020-02-29', check_ins: 0, walk_ins: 0 });
  expect(await readCsv('attendance', { period: 'month', day: '2020-02-15' })).toEqual([HEADER]);
});

[
  { query: 'period=week', field: 'period' },
  { query: 'day=2020-02-30', field: 'day' },
  { query: 'format=pdf', field: 'format' },
  { query: 'month=2', field: 'month' },
].forEach(({ query, field }) => {
  test(`the attendance report refuses ${query}`, async () => {
    expectInvalid(await send('admin', 'GET', `/reports/attendance?${query}`), field);
  });
});
