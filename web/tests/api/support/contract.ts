import { expect } from '@playwright/test';
import { z } from 'zod';

import { type ApiAnswer, expectStatus } from './client';

export const MISSING_ID = '00000000-0000-4000-8000-000000000000';

const errorSchema = z.strictObject({
  error: z.strictObject({
    code: z.string().regex(/^[a-z][a-z0-9_]*$/),
    message: z.string().min(1),
    details: z.array(z.strictObject({ field: z.string(), issue: z.string() })).optional(),
    request_id: z.uuid(),
  }),
});

export const createPageSchema = <Item extends z.ZodType>(item: Item) =>
  z.strictObject({
    items: z.array(item),
    page: z.number().int().min(1),
    size: z.number().int().min(1).max(100),
    total: z.number().int().min(0),
  });

export const expectError = (answer: ApiAnswer, status: number, code?: string): void => {
  expectStatus(answer, status);

  const { error } = errorSchema.parse(answer.body);

  expect(error.request_id).toBe(answer.headers['x-request-id']);
  if (code) expect(error.code, answer.call).toBe(code);
};

export const expectInvalid = (answer: ApiAnswer, field: string): void => {
  expectError(answer, 422);

  const { error } = errorSchema.parse(answer.body);

  expect(
    error.details?.map((detail) => detail.field),
    answer.call,
  ).toContain(field);
};
