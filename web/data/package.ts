import 'server-only';

import type { Package } from '@/types/package';

const SAMPLE_PACKAGES: Package[] = [
  { id: 'day-pass', name: 'Day pass', length: 1, unit: 'days', price: '150.00', sold_this_month: 97, is_on_sale: true },
  { id: 'weekly', name: 'Weekly', length: 7, unit: 'days', price: '500.00', sold_this_month: 12, is_on_sale: true },
  { id: 'monthly', name: 'Monthly', length: 30, unit: 'days', price: '1500.00', sold_this_month: 142, is_on_sale: true },
  { id: 'annual', name: 'Annual', length: 365, unit: 'days', price: '9000.00', sold_this_month: 6, is_on_sale: true },
  { id: 'student-monthly', name: 'Student monthly', length: 30, unit: 'days', price: '1200.00', sold_this_month: 0, is_on_sale: false },
  { id: 'coaching-10', name: 'Coaching, 10 sessions', length: 10, unit: 'sessions', price: '4000.00', sold_this_month: 3, is_on_sale: true },
];

export const packageData = {
  list: async (): Promise<Package[]> => SAMPLE_PACKAGES,
};
