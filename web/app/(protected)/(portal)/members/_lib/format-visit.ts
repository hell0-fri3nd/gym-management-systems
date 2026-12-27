import { addDays, formatShortDate, SAMPLE_TODAY } from '@/lib/format';

const GYM_TIME_ZONE = 'Asia/Manila';

const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: GYM_TIME_ZONE });
const dateFormat = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: GYM_TIME_ZONE,
});

export const formatGymTime = (instant: string): string => timeFormat.format(new Date(instant));

export const getGymDate = (instant: string): string => dateFormat.format(new Date(instant));

export const formatVisitDay = (date: string | null): string => {
  if (!date) return 'No visits yet';
  if (date === SAMPLE_TODAY) return 'Today';
  if (date === addDays(SAMPLE_TODAY, -1)) return 'Yesterday';

  return formatShortDate(date);
};
