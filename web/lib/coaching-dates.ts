import { addDays, formatDate, formatShortDate } from '@/lib/format';

export const WEEKDAYS = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 7, label: 'Sun' },
] as const;

export const toLocalDate = (date: string): Date => {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);

  return new Date(year, month - 1, day);
};

export const toDateString = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
};

export const getWeekday = (date: string): number => toLocalDate(date).getDay() || 7;

export const getWeekStart = (date: string): string => addDays(date, 1 - getWeekday(date));

export const getWeekDates = (weekStart: string): string[] =>
  WEEKDAYS.map(({ value }) => addDays(weekStart, value - 1));

export const toMinutes = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);

  return hours * 60 + minutes;
};

export const getHour = (time: string): number => Math.floor(toMinutes(time) / 60);

export const formatHour = (hour: number): string => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

export const formatTime = (time: string): string => {
  const hour = getHour(time);

  return `${hour % 12 || 12}:${time.slice(3)} ${hour < 12 ? 'AM' : 'PM'}`;
};

export const formatCompactTime = (time: string): string =>
  time.endsWith(':00') ? formatHour(getHour(time)) : formatTime(time);

export const formatDay = (date: string): string =>
  formatDate(date, { weekday: 'long', month: 'short', day: 'numeric' });

export const formatWhen = (date: string, time: string): string => `${formatDay(date)}, ${formatTime(time)}`;

export const formatShortWhen = (date: string, time: string): string =>
  `${formatDate(date, { weekday: 'short', month: 'short', day: 'numeric' })} at ${formatTime(time)}`;

export const formatWeekRange = (weekStart: string): string =>
  `${formatShortDate(weekStart)} to ${formatShortDate(addDays(weekStart, 6))}`;

export const countSlots = (startTime: string, endTime: string, minutes: number): number =>
  Math.max(0, Math.floor((toMinutes(endTime) - toMinutes(startTime)) / minutes));
