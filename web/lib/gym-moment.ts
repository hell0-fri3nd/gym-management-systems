import { formatGymTime, toGymDate } from '@/lib/clock';
import { addDays, formatDate, formatShortDate } from '@/lib/format';

const formatDay = (date: string, today: string) => {
  if (date === today) return 'Today';
  if (date === addDays(today, -1)) return 'Yesterday';
  if (date.slice(0, 4) === today.slice(0, 4)) return formatShortDate(date);

  return formatDate(date, { month: 'short', day: 'numeric', year: 'numeric' });
};

export const formatGymMoment = (dateTime: string, today: string): string =>
  `${formatDay(toGymDate(dateTime), today)}, ${formatGymTime(dateTime)}`;
