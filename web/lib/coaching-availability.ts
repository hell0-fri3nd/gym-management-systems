import { countSlots, formatDay, formatTime, getWeekDates, getWeekday, WEEKDAYS } from '@/lib/coaching-dates';
import type { AvailabilityForm, AvailableTime } from '@/types/coaching';

const getTimeWeekday = ({ weekday, available_date }: AvailableTime) =>
  available_date ? getWeekday(available_date) : weekday;

const sharesDay = (first: AvailableTime, second: AvailableTime) =>
  first.available_date && second.available_date
    ? first.available_date === second.available_date
    : getTimeWeekday(first) === getTimeWeekday(second);

export const overlapsTime = (first: AvailableTime, second: AvailableTime): boolean =>
  sharesDay(first, second) && first.start_time < second.end_time && second.start_time < first.end_time;

export const isSameTime = (first: AvailableTime, second: AvailableTime): boolean =>
  first.weekday === second.weekday &&
  first.available_date === second.available_date &&
  first.start_time === second.start_time;

export const isAvailableOn = ({ weekday, available_date }: AvailableTime, date: string): boolean =>
  available_date === date || weekday === getWeekday(date);

export const createAvailableTimes = (form: AvailabilityForm, today: string): AvailableTime[] => {
  const { start_time, end_time, session_minutes } = form;

  if (countSlots(start_time, end_time, session_minutes) === 0) return [];

  return getWeekDates(form.week_start)
    .filter((date) => form.weekdays.includes(getWeekday(date)) && (form.is_weekly || date >= today))
    .map((date) => ({
      weekday: form.is_weekly ? getWeekday(date) : null,
      available_date: form.is_weekly ? null : date,
      start_time,
      end_time,
      session_minutes,
    }));
};

export const formatAvailableTime = (time: AvailableTime): string => {
  const weekday = WEEKDAYS.find(({ value }) => value === time.weekday)?.label;
  const day = time.available_date ? `on ${formatDay(time.available_date)}` : `every ${weekday}`;

  return `${day}, ${formatTime(time.start_time)} to ${formatTime(time.end_time)}`;
};
