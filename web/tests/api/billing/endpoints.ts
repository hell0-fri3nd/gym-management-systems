import { MISSING_ID } from '../support/contract';
import type { Endpoint } from '../support/endpoint';

export const BILLING_ENDPOINTS: readonly Endpoint[] = [
  { method: 'GET', path: '/packages' },
  {
    method: 'POST',
    path: '/packages',
    data: { name: 'Test Refused', kind: 'day_pass', length: 2, price: '1.00', password: 'not-a-real-password' },
    refusedRoles: ['staff', 'coach', 'member'],
  },
  { method: 'GET', path: '/packages/{package_id}' },
  {
    method: 'PATCH',
    path: '/packages/{package_id}',
    data: { price: '1.00', password: 'not-a-real-password' },
    refusedRoles: ['staff', 'coach', 'member'],
  },
  { method: 'GET', path: '/payments', refusedRoles: ['coach', 'member'] },
  {
    method: 'POST',
    path: '/payments',
    data: { package_id: MISSING_ID, method: 'cash', member_user_id: MISSING_ID },
    refusedRoles: ['coach', 'member'],
  },
  {
    method: 'POST',
    path: '/payments/{payment_id}/cancel',
    data: { reason: 'Test refused', password: 'not-a-real-password' },
    refusedRoles: ['coach', 'member'],
  },
  { method: 'GET', path: '/members/{member_id}/memberships' },
  {
    method: 'POST',
    path: '/members/{member_id}/memberships',
    data: { package_id: MISSING_ID, method: 'cash' },
    refusedRoles: ['coach', 'member'],
  },
  { method: 'GET', path: '/memberships', refusedRoles: ['coach', 'member'] },
  { method: 'GET', path: '/members/{member_id}/coaching-packs' },
  {
    method: 'POST',
    path: '/members/{member_id}/coaching-packs',
    data: { package_id: MISSING_ID, method: 'cash', coach_user_id: MISSING_ID },
    refusedRoles: ['coach', 'member'],
  },
  {
    method: 'PATCH',
    path: '/coaching-packs/{pack_id}',
    data: { coach_user_id: MISSING_ID },
    refusedRoles: ['staff', 'coach', 'member'],
  },
];
