import { formatDate } from '@/lib/format';

export const describeChange = (change: string | number, comparedTo: string): string => {
  const value = String(change);

  return value.startsWith('-') ? `${value.slice(1)} less than ${comparedTo}` : `${value} more than ${comparedTo}`;
};

export const formatDayLabel = (date: string): string =>
  formatDate(date, { weekday: 'long', month: 'short', day: 'numeric' });

export const formatMonthLabel = (date: string): string => formatDate(date, { month: 'long', year: 'numeric' });
