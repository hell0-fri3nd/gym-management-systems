import type { Endpoint } from '../support/endpoint';

export const MESSENGER_ENDPOINTS: readonly Endpoint[] = [
  { method: 'GET', path: '/messenger/connection', refusedRoles: ['staff', 'coach', 'member'] },
  { method: 'POST', path: '/messenger/connection', refusedRoles: ['staff', 'coach', 'member'] },
  { method: 'PATCH', path: '/messenger/connection', refusedRoles: ['staff', 'coach', 'member'] },
  { method: 'DELETE', path: '/messenger/connection', refusedRoles: ['staff', 'coach', 'member'] },
  { method: 'POST', path: '/messenger/connection/test', refusedRoles: ['staff', 'coach', 'member'] },
  { method: 'GET', path: '/messenger/conversations', refusedRoles: ['coach', 'member'] },
  { method: 'GET', path: '/messenger/webhook', isPublic: true },
  { method: 'POST', path: '/messenger/webhook', isPublic: true },
];
