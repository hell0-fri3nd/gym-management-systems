import { MISSING_ID } from '../support/contract';
import type { Endpoint } from '../support/endpoint';

export const MEMBER_ENDPOINTS: readonly Endpoint[] = [
  { method: 'GET', path: '/members', refusedRoles: ['coach', 'member'] },
  {
    method: 'POST',
    path: '/members',
    data: {
      name: 'Test Refused',
      contact_number: '08000000000',
      email: 'test.refused@example.com',
      birth_date: '1995-05-05',
      emergency_contact_name: 'Test Contact',
      emergency_contact_number: '09170000001',
      has_consented: true,
      package_id: MISSING_ID,
      payment_method: 'cash',
    },
    refusedRoles: ['coach', 'member'],
  },
  { method: 'GET', path: '/members/{member_id}' },
  {
    method: 'PATCH',
    path: '/members/{member_id}',
    data: { name: 'Test Refused' },
    refusedRoles: ['coach', 'member'],
  },
];
