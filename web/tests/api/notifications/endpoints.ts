import type { Endpoint } from '../support/endpoint';

const PUSH_ENDPOINT = 'https://push.example.com/test-only/not-a-phone';

export const NOTIFICATION_ENDPOINTS: readonly Endpoint[] = [
  { method: 'GET', path: '/notifications' },
  { method: 'POST', path: '/notifications/read' },
  { method: 'POST', path: '/notifications/{notification_id}/dismiss' },
  {
    method: 'POST',
    path: '/push-subscriptions',
    data: { endpoint: PUSH_ENDPOINT, keys: { p256dh: 'test-only-public-key', auth: 'test-only-auth-key' } },
  },
  { method: 'DELETE', path: '/push-subscriptions', data: { endpoint: PUSH_ENDPOINT } },
  { method: 'GET', path: '/reminder-settings', refusedRoles: ['staff', 'coach', 'member'] },
  { method: 'PUT', path: '/reminder-settings', refusedRoles: ['staff', 'coach', 'member'] },
  { method: 'POST', path: '/reminder-settings/test', refusedRoles: ['staff', 'coach', 'member'] },
  { method: 'POST', path: '/members/{member_id}/remind', refusedRoles: ['coach', 'member'] },
];
