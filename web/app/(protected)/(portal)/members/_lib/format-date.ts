import { formatDate, formatShortDate } from '@/lib/format';

export const formatFullDate = (date: string): string =>
  formatDate(date, { month: 'long', day: 'numeric', year: 'numeric' });

export const formatDateWithYear = (date: string): string =>
  formatDate(date, { month: 'short', day: 'numeric', year: 'numeric' });

export const formatNearDate = (date: string, today: string): string =>
  date.slice(0, 4) === today.slice(0, 4) ? formatShortDate(date) : formatDateWithYear(date);
