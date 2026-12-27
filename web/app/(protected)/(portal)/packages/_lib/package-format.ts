import type { Package } from '@/types/package';

const UNIT_LABELS = {
  days: { one: 'day', many: 'days' },
  sessions: { one: 'session', many: 'sessions' },
} as const satisfies Record<Package['unit'], { one: string; many: string }>;

export const formatPackageLength = ({ length, unit }: Pick<Package, 'length' | 'unit'>): string => {
  const label = UNIT_LABELS[unit];

  return `${length} ${length === 1 ? label.one : label.many}`;
};
