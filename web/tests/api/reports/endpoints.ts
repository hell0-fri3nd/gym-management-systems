import type { Endpoint } from '../support/endpoint';

export const REPORT_ENDPOINTS: readonly Endpoint[] = [
  { method: 'GET', path: '/audit-events', refusedRoles: ['staff', 'coach', 'member'] },
  { method: 'GET', path: '/reports/dashboard' },
  { method: 'GET', path: '/reports/sales', refusedRoles: ['staff', 'coach', 'member'] },
  { method: 'GET', path: '/reports/attendance', refusedRoles: ['staff', 'coach', 'member'] },
];
