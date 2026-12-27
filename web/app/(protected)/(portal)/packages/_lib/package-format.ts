import { formatPeso } from '@/lib/format';
import type { Package, PackageForm } from '@/types/package';

const UNIT_LABELS = {
  days: { one: 'day', many: 'days' },
  sessions: { one: 'session', many: 'sessions' },
} as const satisfies Record<Package['unit'], { one: string; many: string }>;

export const formatPackageLength = ({ length, unit }: Pick<Package, 'length' | 'unit'>): string => {
  const label = UNIT_LABELS[unit];

  return `${length} ${length === 1 ? label.one : label.many}`;
};

export const describeSaved = (
  { name, price, is_on_sale: isOnSale }: PackageForm,
  isEdit: boolean,
): { title: string; description: string } => {
  if (isEdit) return { title: `${name} saved`, description: 'Changes apply to new purchases only.' };

  return {
    title: `${name} added`,
    description: isOnSale
      ? `On sale at the front desk for ${formatPeso(price)}.`
      : 'It stays hidden until you put it on sale.',
  };
};
