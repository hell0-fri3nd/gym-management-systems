export const ROLES = ['admin', 'staff', 'coach', 'member'] as const;

export type Role = (typeof ROLES)[number];

export const DEFAULT_DASHBOARD_VIEW: Role = 'staff';

export const getDashboardView = (view: string | null): Role =>
  ROLES.find((role) => role === view) ?? DEFAULT_DASHBOARD_VIEW;

export const SAMPLE_USERS = {
  admin: { name: 'Art Lisboa', label: 'Admin' },
  staff: { name: 'Bea Cruz', label: 'Staff' },
  coach: { name: 'Paolo Ramos', label: 'Coach' },
  member: { name: 'Maria Santos', label: 'Member' },
} as const satisfies Record<Role, { name: string; label: string }>;
