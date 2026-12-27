import { formatClock } from '@/lib/gym-hours';
import type { GymBusyness, GymStatus, WeekdayPeak } from '@/types/gym-status';

export type GymNowCopy = { title: string; hours: string };

export type GymNowBar = { hour: number; level: number; isToday: boolean };

export const GYM_NOW_MAX_LEVEL = 10;

const LOWEST_BAR = 0.8;

const BUSYNESS_TITLES = {
  quiet: 'Quiet right now',
  moderate: 'Fairly busy right now',
  busy: 'Busy right now',
} as const satisfies Record<GymBusyness, string>;

export const describeGymNow = (status: GymStatus | null, time: string | null): GymNowCopy => {
  const title = 'The gym right now';

  if (!status) return { title, hours: 'We can’t show how busy it is at the moment. You can still sign in.' };

  const { opening_time: opens, closing_time: closes, busyness } = status;

  if (!opens || !closes) return { title, hours: 'No opening hours are posted for today. Ask the front desk.' };

  const isOpen = time === null ? status.is_open : opens.slice(0, 5) <= time && time < closes.slice(0, 5);

  if (isOpen) {
    return {
      title: busyness ? BUSYNESS_TITLES[busyness] : 'Open right now',
      hours: `The gym closes at ${formatClock(closes)}.`,
    };
  }

  const hasClosed = time !== null && time >= closes.slice(0, 5);

  return {
    title: 'Closed right now',
    hours: hasClosed ? `The gym closed at ${formatClock(closes)}.` : `The gym opens at ${formatClock(opens)}.`,
  };
};

const findBarHours = ({ today, peak_hours: peakHours }: GymStatus) => {
  if (today.length > 0) return today;

  const openDay = peakHours.find(({ hours }) => hours.length > 0);

  return openDay ? openDay.hours.map(({ hour }) => ({ hour, level: 0 })) : [];
};

export const createGymNowBars = (status: GymStatus | null, usual: WeekdayPeak | null): GymNowBar[] => {
  if (!status) return [];

  const usualLevels = new Map(usual?.hours.map(({ hour, level }) => [hour, level]));

  return findBarHours(status).map(({ hour, level }) => ({
    hour,
    level: Math.max(level > 0 ? level : (usualLevels.get(hour) ?? 0), LOWEST_BAR),
    isToday: level > 0,
  }));
};
