import type { Package } from '@/types/package';

export const isMembershipOnSale = ({ kind, is_on_sale: isOnSale }: Package): boolean =>
  isOnSale && kind === 'membership';

export const isCoachingOnSale = ({ kind, is_on_sale: isOnSale }: Package): boolean => isOnSale && kind === 'coaching';
