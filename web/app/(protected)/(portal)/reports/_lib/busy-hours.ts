import type { BusyHour } from '@/types/report';

type BusyGrid = {
  hours: number[];
  weekdays: { weekday: number; label: string; averages: number[] }[];
};

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const getWeekdayLabel = (weekday: number): string => WEEKDAY_LABELS[weekday - 1];

export const createBusyGrid = (busyHours: BusyHour[]): BusyGrid => {
  const found = busyHours.map(({ hour }) => hour);
  const first = Math.min(...found);
  const hours = found.length > 0 ? Array.from({ length: Math.max(...found) - first + 1 }, (_, index) => first + index) : [];
  const averages = new Map(busyHours.map((item) => [`${item.weekday}-${item.hour}`, item.average_check_ins]));

  return {
    hours,
    weekdays: WEEKDAY_LABELS.map((label, index) => ({
      weekday: index + 1,
      label,
      averages: hours.map((hour) => averages.get(`${index + 1}-${hour}`) ?? 0),
    })),
  };
};

export const formatAverage = (average: number): string => average.toLocaleString('en-US', { maximumFractionDigits: 1 });
