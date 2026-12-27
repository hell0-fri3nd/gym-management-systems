import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { expectStatus, send } from '../support/client';
import { expectError } from '../support/contract';

test('the health check answers without a token', async () => {
  const answer = await send('nobody', 'GET', '/health');

  expectStatus(answer, 200);
  expect(answer.body).toEqual({ status: 'ok' });
  expect(z.uuid().safeParse(answer.headers['x-request-id']).success).toBe(true);
  expect(answer.headers['x-content-type-options']).toBe('nosniff');
});

test('a path that does not exist answers in the one error shape', async () => {
  expectError(await send('nobody', 'GET', '/no-such-path'), 404, 'not_found');
});
