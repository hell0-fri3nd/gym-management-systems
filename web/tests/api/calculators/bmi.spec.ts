import { expect, test } from '@playwright/test';

import { TEST_ROLES } from '../../e2e/support/roles';
import { read, send } from '../support/client';
import { expectInvalid } from '../support/contract';

import { bmiSchema } from './schemas';

const METRIC = { unit: 'metric', height_cm: 170, weight_kg: 65 };
const IMPERIAL = { unit: 'imperial', feet: 5, inches: 7, weight_lb: 150 };

const RESULTS = [
  { body: { ...METRIC, height_cm: 200, weight_kg: 73.6 }, bmi: 18.4, category: 'underweight' },
  { body: { ...METRIC, height_cm: 200, weight_kg: 74 }, bmi: 18.5, category: 'normal' },
  { body: { ...METRIC, height_cm: 200, weight_kg: 99.6 }, bmi: 24.9, category: 'normal' },
  { body: { ...METRIC, height_cm: 200, weight_kg: 100 }, bmi: 25, category: 'overweight' },
  { body: { ...METRIC, height_cm: 200, weight_kg: 119.6 }, bmi: 29.9, category: 'overweight' },
  { body: { ...METRIC, height_cm: 200, weight_kg: 120 }, bmi: 30, category: 'obese' },
  { body: { ...METRIC, height_cm: 100, weight_kg: 20 }, bmi: 20, category: 'normal' },
  { body: { ...METRIC, height_cm: 250, weight_kg: 300 }, bmi: 48, category: 'obese' },
  { body: IMPERIAL, bmi: 23.5, category: 'normal' },
];

const INVALID = [
  { body: { ...METRIC, height_cm: 99.9 }, field: 'body.metric.height_cm' },
  { body: { ...METRIC, height_cm: 250.1 }, field: 'body.metric.height_cm' },
  { body: { ...METRIC, weight_kg: 19.9 }, field: 'body.metric.weight_kg' },
  { body: { ...METRIC, weight_kg: 300.1 }, field: 'body.metric.weight_kg' },
  { body: { ...METRIC, weight_kg: 'heavy' }, field: 'body.metric.weight_kg' },
  { body: { ...METRIC, weight_lb: 150 }, field: 'body.metric.weight_lb' },
  { body: { ...IMPERIAL, feet: 2 }, field: 'body.imperial.feet' },
  { body: { ...IMPERIAL, feet: 9 }, field: 'body.imperial.feet' },
  { body: { ...IMPERIAL, inches: 12 }, field: 'body.imperial.inches' },
  { body: { ...IMPERIAL, weight_lb: 43.9 }, field: 'body.imperial.weight_lb' },
  { body: { ...IMPERIAL, weight_lb: 660.1 }, field: 'body.imperial.weight_lb' },
  { body: { ...METRIC, unit: 'stones' }, field: 'body' },
  { body: undefined, field: 'body' },
];

RESULTS.forEach(({ body, bmi, category }) => {
  test(`${JSON.stringify(body)} is a BMI of ${bmi}, ${category}`, async () => {
    expect(await read('member', 'POST', '/calculations/bmi', bmiSchema, { data: { body } })).toMatchObject({
      bmi,
      category,
    });
  });
});

INVALID.forEach(({ body, field }) => {
  test(`${JSON.stringify(body)} is refused for ${field}`, async () => {
    expectInvalid(await send('member', 'POST', '/calculations/bmi', { data: { body } }), field);
  });
});

TEST_ROLES.forEach((role) => {
  test(`${role} calculates a BMI`, async () => {
    expect(await read(role, 'POST', '/calculations/bmi', bmiSchema, { data: { body: METRIC } })).toMatchObject({
      bmi: 22.5,
      category: 'normal',
    });
  });
});
