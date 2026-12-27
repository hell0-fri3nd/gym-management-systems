import { formatClock } from '@/lib/gym-hours';
import type { GymBusyness, GymStatus } from '@/types/gym-status';

export type GymNowCopy = { title: string; hours: string };

export type GymNowBar = { hour: number; level: number; isNow: boolean };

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

export const createGymNowBars = (status: GymStatus | null): GymNowBar[] =>
  (status?.last_24_hours ?? []).map(({ hour, level }, index, hours) => ({
    hour,
    level: Math.max(level, LOWEST_BAR),
    isNow: index === hours.length - 1,
  }));
