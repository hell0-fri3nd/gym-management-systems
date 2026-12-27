import type { Endpoint } from '../support/endpoint';

const BODY = { unit: 'metric', height_cm: 170, weight_kg: 65 };

export const CALCULATOR_ENDPOINTS: readonly Endpoint[] = [
  { method: 'POST', path: '/calculations/bmi', data: { body: BODY } },
  {
    method: 'POST',
    path: '/calculations/tdee',
    data: { body: BODY, sex: 'female', age: 30, activity: 'light' },
  },
];
