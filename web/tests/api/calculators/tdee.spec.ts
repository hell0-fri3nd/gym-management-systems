import { expect, test } from '@playwright/test';

import { TEST_ROLES } from '../../e2e/support/roles';
import { read, send } from '../support/client';
import { expectInvalid } from '../support/contract';

import { tdeeSchema } from './schemas';

const MAN = {
  body: { unit: 'metric', height_cm: 180, weight_kg: 80 },
  sex: 'male',
  age: 26,
  activity: 'moderate',
};

const WOMAN = {
  body: { unit: 'metric', height_cm: 170, weight_kg: 65 },
  sex: 'female',
  age: 30,
  activity: 'light',
};

const ACTIVITIES = [
  { activity: 'sedentary', tdee: 2160 },
  { activity: 'light', tdee: 2475 },
  { activity: 'moderate', tdee: 2790 },
  { activity: 'very', tdee: 3105 },
  { activity: 'extra', tdee: 3420 },
];

const RESULTS = [
  {
    name: 'a woman by Mifflin-St Jeor',
    data: WOMAN,
    result: { bmr: 1402, tdee: 1927, tdee_without_body_fat: 1927, lose_weight: 1427, gain_weight: 2227 },
  },
  {
    name: 'a man in feet, inches and pounds',
    data: { ...MAN, body: { unit: 'imperial', feet: 5, inches: 10, weight_lb: 176 }, age: 35, activity: 'light' },
    result: { bmr: 1740, tdee: 2392, tdee_without_body_fat: 2392, lose_weight: 1892, gain_weight: 2692 },
  },
  {
    name: 'a known body fat by Katch-McArdle',
    data: { ...MAN, body_fat_percent: 20 },
    result: { bmr: 1752, tdee: 2716, tdee_without_body_fat: 2790, lose_weight: 2216, gain_weight: 3016 },
  },
];

const INVALID = [
  { name: 'age 14', change: { age: 14 }, field: 'age' },
  { name: 'age 101', change: { age: 101 }, field: 'age' },
  { name: 'body fat under 3', change: { body_fat_percent: 2.9 }, field: 'body_fat_percent' },
  { name: 'body fat over 60', change: { body_fat_percent: 60.1 }, field: 'body_fat_percent' },
  { name: 'an unknown sex', change: { sex: 'unknown' }, field: 'sex' },
  { name: 'an unknown activity', change: { activity: 'lazy' }, field: 'activity' },
  { name: 'no activity', change: { activity: undefined }, field: 'activity' },
  { name: 'an unknown field', change: { name: 'Test' }, field: 'name' },
  {
    name: 'a height out of range',
    change: { body: { ...MAN.body, height_cm: 99 } },
    field: 'body.metric.height_cm',
  },
];

ACTIVITIES.forEach(({ activity, tdee }) => {
  test(`a BMR of 1800 with ${activity} activity is ${tdee} calories a day`, async () => {
    const answer = await read('member', 'POST', '/calculations/tdee', tdeeSchema, { data: { ...MAN, activity } });

    expect(answer).toMatchObject({ bmr: 1800, tdee, lose_weight: tdee - 500, gain_weight: tdee + 300 });
  });
});

RESULTS.forEach(({ name, data, result }) => {
  test(`works out ${name}`, async () => {
    expect(await read('member', 'POST', '/calculations/tdee', tdeeSchema, { data })).toMatchObject(result);
  });
});

INVALID.forEach(({ name, change, field }) => {
  test(`refuses ${name}`, async () => {
    expectInvalid(await send('member', 'POST', '/calculations/tdee', { data: { ...MAN, ...change } }), field);
  });
});

TEST_ROLES.forEach((role) => {
  test(`${role} calculates a TDEE`, async () => {
    expect((await read(role, 'POST', '/calculations/tdee', tdeeSchema, { data: WOMAN })).tdee).toBe(1927);
  });
});
