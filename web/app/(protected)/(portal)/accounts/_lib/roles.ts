import type { StaffRole } from '@/types/account';

export const ROLE_DETAILS = {
  staff: { label: 'Staff', description: 'Members, payments and check-in' },
  coach: { label: 'Coach', description: 'Own schedule and clients' },
  admin: { label: 'Admin', description: 'Everything, including prices and reports' },
} as const satisfies Record<StaffRole, { label: string; description: string }>;
