import type { TestRole } from '../../e2e/support/roles';

import type { Method } from './client';
import { MISSING_ID } from './contract';

export type Endpoint = {
  method: Method;
  path: string;
  query?: string;
  data?: unknown;
  isPublic?: boolean;
  refusedRoles?: readonly TestRole[];
};

export const getEndpointName = ({ method, path }: Endpoint): string => `${method} ${path}`;

export const getSamplePath = ({ path, query = '' }: Endpoint): string =>
  `${path.replace(/\{[^}]+\}/g, MISSING_ID)}${query}`;
