import { type Role, ROLES } from '@/lib/navigation';

const FRONT_DESK = ['admin', 'staff'] as const;
const ADMIN = ['admin'] as const;
const COACH = ['coach'] as const;
const MEMBER = ['member'] as const;

export const ROUTE_ROLES = {
  '/dashboard': ROLES,
  '/check-in': FRONT_DESK,
  '/members': FRONT_DESK,
  '/members/new': FRONT_DESK,
  '/members/[id]': FRONT_DESK,
  '/members/[id]/renew': FRONT_DESK,
  '/payments': FRONT_DESK,
  '/payments/end-shift': FRONT_DESK,
  '/attendance': FRONT_DESK,
  '/packages': ADMIN,
  '/reports': ADMIN,
  '/staff-accounts': ADMIN,
  '/settings/reminders': ADMIN,
  '/settings/messenger': ADMIN,
  '/schedule': COACH,
  '/clients': COACH,
  '/scan': MEMBER,
  '/visits': MEMBER,
  '/coaching': MEMBER,
  '/calculators': ROLES,
  '/account': ROLES,
} as const satisfies Record<string, readonly Role[]>;

export type ProtectedRoute = keyof typeof ROUTE_ROLES;

export const hasAnyRole = (roles: readonly Role[], allowed: readonly Role[]): boolean =>
  allowed.some((role) => roles.includes(role));
