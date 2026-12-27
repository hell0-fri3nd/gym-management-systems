import { expect, test } from '@playwright/test';

import { ENDPOINTS } from './endpoints';
import { send } from './support/client';
import { expectError } from './support/contract';
import { getEndpointName, getSamplePath } from './support/endpoint';

const PROTECTED = ENDPOINTS.filter(({ isPublic }) => !isPublic);

test.describe('without a token', () => {
  PROTECTED.forEach((endpoint) => {
    test(`${getEndpointName(endpoint)} is refused`, async () => {
      const answer = await send('nobody', endpoint.method, getSamplePath(endpoint), { data: endpoint.data });

      expectError(answer, 401);
      expect(answer.headers['www-authenticate']).toBe('Bearer');
    });
  });
});

PROTECTED.forEach((endpoint) => {
  endpoint.refusedRoles?.forEach((role) => {
    test(`${getEndpointName(endpoint)} is refused to ${role}`, async () => {
      const answer = await send(role, endpoint.method, getSamplePath(endpoint), { data: endpoint.data });

      expectError(answer, 403);
    });
  });
});
