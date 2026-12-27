import { expect, request, test } from '@playwright/test';
import { z } from 'zod';

import { ENDPOINTS } from './endpoints';
import { getEndpointName } from './support/endpoint';
import { getLocalApi } from './support/local-api';

const PREFIX = '/api/v1';

const openApiSchema = z.object({ paths: z.record(z.string(), z.record(z.string(), z.unknown())) });

test('every endpoint the API serves is on the test list, and nothing else', async () => {
  const context = await request.newContext();
  const response = await context.get(`${getLocalApi().origin}/openapi.json`);
  expect(response.status(), 'openapi.json is served only when ENVIRONMENT=development').toBe(200);

  const { paths } = openApiSchema.parse(await response.json());
  await context.dispose();

  const served = Object.entries(paths).flatMap(([path, methods]) =>
    Object.keys(methods).map((method) => `${method.toUpperCase()} ${path.replace(PREFIX, '')}`),
  );

  expect(ENDPOINTS.map(getEndpointName).sort()).toEqual(served.sort());
});
