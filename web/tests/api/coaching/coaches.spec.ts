import { expect, test } from '@playwright/test';

import { TEST_ROLES } from '../../e2e/support/roles';
import { read, send } from '../support/client';
import { createPageSchema, expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { readAvailability, readSlots, saveAvailability } from './availability';
import { addDays } from './clock';
import { readPerson } from './desk';
import { clientSchema, coachSchema } from './schemas';

const WEEKLY = { weekday: 1, start_time: '09:00', end_time: '10:00', session_minutes: 60 };
const MONDAY = '2030-01-07';

const INVALID_TIMES = [
  { name: 'weekday 0', times: [{ ...WEEKLY, weekday: 0 }], field: 'availabilities.0.weekday' },
  { name: 'weekday 8', times: [{ ...WEEKLY, weekday: 8 }], field: 'availabilities.0.weekday' },
  { name: 'a weekday and a date', times: [{ ...WEEKLY, available_date: MONDAY }], field: 'availabilities.0' },
  { name: 'no weekday and no date', times: [{ ...WEEKLY, weekday: null }], field: 'availabilities.0' },
  { name: 'an end before the start', times: [{ ...WEEKLY, end_time: '08:00' }], field: 'availabilities.0' },
  { name: 'no room for a session', times: [{ ...WEEKLY, end_time: '09:59' }], field: 'availabilities.0' },
  { name: '14 minutes', times: [{ ...WEEKLY, session_minutes: 14 }], field: 'availabilities.0.session_minutes' },
  { name: '241 minutes', times: [{ ...WEEKLY, session_minutes: 241 }], field: 'availabilities.0.session_minutes' },
  { name: 'seconds', times: [{ ...WEEKLY, start_time: '09:00:30' }], field: 'availabilities.0.start_time' },
  { name: 'a field the API owns', times: [{ ...WEEKLY, id: MISSING_ID }], field: 'availabilities.0.id' },
  { name: 'two times that overlap', times: [WEEKLY, { ...WEEKLY, start_time: '09:30', end_time: '10:30' }] },
  {
    name: 'a date that overlaps a weekly time',
    times: [WEEKLY, { ...WEEKLY, weekday: null, available_date: MONDAY }],
  },
];

test.describe('coaches', () => {
  TEST_ROLES.forEach((role) => {
    test(`${role} sees the active coaches by name, without contact details`, async () => {
      const coach = await readPerson('coach');
      const { items, page, size } = await read(role, 'GET', '/coaches?size=100', createPageSchema(coachSchema));

      expect({ page, size }).toEqual({ page: 1, size: 100 });
      expect(items.find(({ id }) => id === coach.id)?.name).toBe(coach.name);
      expect(items.map(({ name }) => name)).toEqual(items.map(({ name }) => name).sort());
    });
  });

  test('the list is paged by 20, and pages outside the limits are refused', async () => {
    const pageSchema = createPageSchema(coachSchema);
    expect((await read('member', 'GET', '/coaches', pageSchema)).size).toBe(20);
    expect((await read('member', 'GET', '/coaches?size=1', pageSchema)).items).toHaveLength(1);
    expectInvalid(await send('member', 'GET', '/coaches?size=101'), 'size');
    expectInvalid(await send('member', 'GET', '/coaches?page=0'), 'page');
  });
});

test.describe('clients', () => {
  test('a coach lists clients by name, and pages outside the limits are refused', async () => {
    const { items } = await read('coach', 'GET', '/coaches/me/clients?size=100', createPageSchema(clientSchema));

    expect(items.map(({ name }) => name)).toEqual(items.map(({ name }) => name).sort());
    items.forEach(({ coaching_pack_id: packId, sessions_left: left }) => expect(packId !== null).toBe(left > 0));
    expectInvalid(await send('coach', 'GET', '/coaches/me/clients?size=101'), 'size');
    expectInvalid(await send('coach', 'GET', '/coaches/me/clients?page=0'), 'page');
  });
});

test.describe('slots', () => {
  test('31 days are listed earliest first and only ahead of now, and past days are empty', async () => {
    const { id } = await readPerson('coach');
    const askedAt = Date.now();
    const slots = await readSlots(id, addDays(0), addDays(30));
    const starts = slots.map(({ starts_at: start }) => Date.parse(start));

    expect(starts).toEqual([...starts].sort((first, second) => first - second));
    starts.forEach((start) => expect(start).toBeGreaterThan(askedAt - 60_000));
    slots.forEach((slot) => expect(Date.parse(slot.ends_at)).toBeGreaterThan(Date.parse(slot.starts_at)));
    expect(await readSlots(id, '2020-01-01', '2020-01-31')).toEqual([]);
  });

  test('a range out of order, too long or incomplete is refused', async () => {
    const { id } = await readPerson('coach');
    const path = `/coaches/${id}/slots`;
    const backwards = await send('member', 'GET', `${path}?from_date=2030-01-02&to_date=2030-01-01`);
    const tooLong = await send('member', 'GET', `${path}?from_date=2030-01-01&to_date=2030-02-01`);

    expectError(backwards, 422, 'invalid_date_range');
    expectInvalid(backwards, 'to_date');
    expectError(tooLong, 422, 'invalid_date_range');
    expectInvalid(await send('member', 'GET', `${path}?from_date=2030-01-01`), 'to_date');
    expectInvalid(await send('member', 'GET', `${path}?from_date=someday&to_date=2030-01-01`), 'from_date');
  });

  test('someone who is not a coach has no slots', async () => {
    const query = 'from_date=2030-01-01&to_date=2030-01-01';
    const { id } = await readPerson('member');

    expectError(await send('member', 'GET', `/coaches/${MISSING_ID}/slots?${query}`), 404, 'coach_not_found');
    expectError(await send('member', 'GET', `/coaches/${id}/slots?${query}`), 404, 'coach_not_found');
    expectInvalid(await send('member', 'GET', `/coaches/someone/slots?${query}`), 'coach_id');
  });
});

test.describe('available times are refused', () => {
  INVALID_TIMES.forEach(({ name, times, field }) => {
    test(`with ${name}`, async () => {
      const saved = await readAvailability();
      const answer = await send('coach', 'PUT', '/coaches/me/availability', { data: { availabilities: times } });

      if (answer.status === 200) await saveAvailability(saved);

      expectInvalid(answer, field ?? 'availabilities');
      expectError(answer, 422, field ? 'invalid_request' : 'overlapping_times');
    });
  });

  test('without the list', async () => {
    const answer = await send('coach', 'PUT', '/coaches/me/availability', { data: {} });

    expectInvalid(answer, 'availabilities');
    expectError(answer, 422, 'invalid_request');
  });
});
