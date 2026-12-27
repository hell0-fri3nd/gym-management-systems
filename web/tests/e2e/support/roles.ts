export const TEST_ROLES = ['admin', 'staff', 'coach', 'member'] as const;

export type TestRole = (typeof TEST_ROLES)[number];

export const getEmail = (role: TestRole): string => `${role}@example.com`;

export const getStoragePath = (role: TestRole): string => `playwright/.auth/${role}.json`;
