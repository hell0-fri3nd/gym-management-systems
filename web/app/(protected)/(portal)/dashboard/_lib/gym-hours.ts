import { formatGymTime } from '@/lib/clock';
import { formatDate } from '@/lib/format';
import { formatHour } from '@/lib/report-copy';
import type { GymStatus, PeakHour } from '@/types/dashboard';

const SUNDAY = 7;

const BUSYNESS_LABELS = {
  quiet: 'Quiet right now.',
  moderate: 'Fairly busy right now.',
  busy: 'Busy right now.',
} as const satisfies Record<NonNullable<GymStatus['busyness']>, string>;

const findDay = ({ peak_hours: peakHours }: GymStatus, today: string) => {
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay() || SUNDAY;

  return peakHours.find((day) => day.weekday === weekday);
};

const createHours = (status: GymStatus, today: string, highlighted: string | null): PeakHour[] =>
  (findDay(status, today)?.hours ?? []).map(({ hour, level }) => ({
    label: formatHour(hour),
    level,
    is_highlighted: formatHour(hour) === highlighted,
  }));

const getCurrentHourLabel = () => formatGymTime(new Date()).replace(/:\d{2}/, '');

export const createPeakHours = (status: GymStatus, today: string): PeakHour[] => {
  const busiestHour = findDay(status, today)?.busiest_hour ?? null;

  return createHours(status, today, busiestHour === null ? null : formatHour(busiestHour));
};

export const createHoursNow = (status: GymStatus, today: string): PeakHour[] =>
  createHours(status, today, getCurrentHourLabel());

export const describePeak = (status: GymStatus, today: string): string => {
  const weekday = formatDate(today, { weekday: 'long' });
  const busiestHour = findDay(status, today)?.busiest_hour ?? null;

  return busiestHour === null
    ? `No peak hours to show for ${weekday}s yet.`
    : `Usually busiest at ${formatHour(busiestHour)} on ${weekday}s.`;
};

export const describeGymNow = (status: GymStatus): string =>
  status.is_open && status.busyness ? BUSYNESS_LABELS[status.busyness] : 'Closed right now.';
