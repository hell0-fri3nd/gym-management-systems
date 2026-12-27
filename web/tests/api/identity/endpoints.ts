import { MISSING_ID } from '../support/contract';
import type { Endpoint } from '../support/endpoint';

const NOT_ADMIN = ['staff', 'coach', 'member'] as const;

export const IDENTITY_ENDPOINTS: readonly Endpoint[] = [
  { method: 'GET', path: '/health', isPublic: true },
  { method: 'POST', path: '/auth/sign-in', isPublic: true },
  { method: 'POST', path: '/auth/refresh', isPublic: true },
  { method: 'POST', path: '/auth/refresh/pin', isPublic: true },
  { method: 'POST', path: '/auth/sign-out', isPublic: true },
  { method: 'GET', path: '/auth/me' },
  { method: 'POST', path: '/auth/password-links', isPublic: true },
  { method: 'POST', path: '/auth/password', isPublic: true },
  { method: 'GET', path: '/users/me' },
  { method: 'PATCH', path: '/users/me', data: {} },
  {
    method: 'PATCH',
    path: '/users/me/password',
    data: { current_password: MISSING_ID, new_password: `unused ${MISSING_ID}` },
  },
  { method: 'PATCH', path: '/users/me/pin', data: { new_pin: '000000', password: MISSING_ID } },
  { method: 'GET', path: '/users/me/sessions' },
  { method: 'DELETE', path: '/users/me/sessions' },
  { method: 'GET', path: '/users', refusedRoles: NOT_ADMIN },
  {
    method: 'POST',
    path: '/users',
    data: { name: 'Test Not Saved', contact_number: '08000000000', roles: ['staff'], specialty: 'Only for a coach' },
    refusedRoles: NOT_ADMIN,
  },
  { method: 'GET', path: '/users/{user_id}', refusedRoles: NOT_ADMIN },
  { method: 'PATCH', path: '/users/{user_id}', data: { name: 'Test Not Saved' }, refusedRoles: NOT_ADMIN },
  { method: 'POST', path: '/users/{user_id}/reset-pin', refusedRoles: NOT_ADMIN },
  { method: 'GET', path: '/users/me/body-measurement' },
  { method: 'PUT', path: '/users/me/body-measurement', data: { height_cm: '170.00', weight_kg: '65.00' } },
  { method: 'DELETE', path: '/users/me/body-measurement' },
];
