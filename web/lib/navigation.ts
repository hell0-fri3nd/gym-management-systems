export const ROLES = ['admin', 'staff', 'coach', 'member'] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS = {
  admin: 'Admin',
  staff: 'Staff',
  coach: 'Coach',
  member: 'Member',
} as const satisfies Record<Role, string>;

const FALLBACK_ROLE: Role = 'member';

export const getPrimaryRole = (roles: readonly Role[]): Role =>
  ROLES.find((role) => roles.includes(role)) ?? FALLBACK_ROLE;

export const getDashboardView = (view: string | null | undefined, roles: readonly Role[]): Role =>
  roles.find((role) => role === view) ?? getPrimaryRole(roles);

export const formatRoles = (roles: readonly Role[]): string =>
  ROLES.filter((role) => roles.includes(role))
    .map((role) => ROLE_LABELS[role])
    .join(', ');

export const SAMPLE_USERS = {
  admin: { name: 'Art Lisboa', label: 'Admin' },
  staff: { name: 'Bea Cruz', label: 'Staff' },
  coach: { name: 'Paolo Ramos', label: 'Coach' },
  member: { name: 'Maria Santos', label: 'Member' },
} as const satisfies Record<Role, { name: string; label: string }>;
