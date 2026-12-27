import type { Endpoint } from '../support/endpoint';
import { MISSING_ID } from '../support/contract';

export const COACHING_ENDPOINTS: readonly Endpoint[] = [
  { method: 'GET', path: '/coaches' },
  { method: 'GET', path: '/coaches/me/availability', refusedRoles: ['admin', 'staff', 'member'] },
  {
    method: 'PUT',
    path: '/coaches/me/availability',
    data: { availabilities: [{ weekday: 8, start_time: '09:00', end_time: '10:00', session_minutes: 60 }] },
    refusedRoles: ['admin', 'staff', 'member'],
  },
  { method: 'GET', path: '/coaches/me/clients', refusedRoles: ['admin', 'staff', 'member'] },
  { method: 'GET', path: '/coaches/{coach_id}/slots', query: '?from_date=2030-01-01&to_date=2030-01-01' },
  { method: 'GET', path: '/coaching-sessions' },
  {
    method: 'POST',
    path: '/coaching-sessions',
    data: {
      coaching_pack_id: MISSING_ID,
      coach_user_id: MISSING_ID,
      starts_at: '2030-01-01T01:00:00Z',
      type: 'Test session',
    },
  },
  { method: 'POST', path: '/coaching-sessions/{session_id}/cancel' },
  {
    method: 'POST',
    path: '/coaching-sessions/{session_id}/complete',
    refusedRoles: ['admin', 'staff', 'member'],
  },
  { method: 'POST', path: '/coaching-sessions/{session_id}/miss', refusedRoles: ['admin', 'staff', 'member'] },
];
