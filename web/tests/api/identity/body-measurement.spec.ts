import { expect, test } from '@playwright/test';

import type { TestRole } from '../../e2e/support/roles';
import { expectStatus, read, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { eventPageSchema, type Measurement, measurementSchema } from './schemas';
import { readProfile } from './session';

const PATH = '/users/me/body-measurement';

const REFUSED_VALUES: readonly (readonly [field: string, data: Record<string, unknown>])[] = [
  ['height_cm', { height_cm: 0, weight_kg: 65 }],
  ['height_cm', { height_cm: 1000, weight_kg: 65 }],
  ['height_cm', { height_cm: '170.555', weight_kg: 65 }],
  ['weight_kg', { height_cm: 170, weight_kg: -1 }],
  ['weight_kg', { height_cm: 170 }],
  ['user_id', { height_cm: 170, weight_kg: 65, user_id: crypto.randomUUID() }],
];

let original: Measurement | null = null;

const save = (data: unknown) => read('coach', 'PUT', PATH, measurementSchema, { data });

const findSaved = async (role: TestRole): Promise<Measurement | null> => {
  const answer = await send(role, 'GET', PATH);

  if (answer.status === 404) return null;

  expectStatus(answer, 200);

  return measurementSchema.parse(answer.body);
};

test.beforeAll(async () => {
  original = await findSaved('coach');
});

test.afterAll(async () => {
  if (!original) {
    await send('coach', 'DELETE', PATH);
    return;
  }

  await save({ height_cm: original.height_cm, weight_kg: original.weight_kg });
});

test('height and weight are saved over the last ones, for that person only', async () => {
  const someoneElse = await findSaved('staff');

  await save({ height_cm: '160.00', weight_kg: '55.00' });
  const saved = await save({ height_cm: 170.5, weight_kg: '65.25' });

  expect(saved).toMatchObject({ height_cm: '170.50', weight_kg: '65.25' });
  expect(await findSaved('coach')).toEqual(saved);
  expect(await findSaved('staff')).toEqual(someoneElse);
});

test('the activity log never has the values', async () => {
  const { id } = await readProfile('coach');
  await save({ height_cm: '171.00', weight_kg: '66.00' });

  const path = `/audit-events?action=body_measurement.save&actor_id=${id}&size=1`;
  const { items } = await read('admin', 'GET', path, eventPageSchema);

  expect(items).toHaveLength(1);
  expect(items[0].changes).toEqual([]);
});

test('invalid values are refused and change nothing', async () => {
  const saved = await save({ height_cm: '172.00', weight_kg: '67.00' });

  for (const [field, data] of REFUSED_VALUES) expectInvalid(await send('coach', 'PUT', PATH, { data }), field);

  expect(await findSaved('coach')).toEqual(saved);
});

test('deleting removes what was saved', async () => {
  await save({ height_cm: '173.00', weight_kg: '68.00' });
  const answer = await send('coach', 'DELETE', PATH);

  expectStatus(answer, 204);
  expect(answer.text).toBe('');
  expectError(await send('coach', 'GET', PATH), 404, 'body_measurement_not_found');
  expectError(await send('coach', 'DELETE', PATH), 404, 'body_measurement_not_found');
});
