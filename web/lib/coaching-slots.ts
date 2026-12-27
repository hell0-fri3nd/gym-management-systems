import { getMinutesAhead, getWeekday, toMinutes, toTimeString } from '@/lib/coaching-dates';
import type { Availability, TimeSlot } from '@/types/coaching';

const FREE_CANCEL_MINUTES = 720;

export const canReturnSession = ({ date, start_time }: TimeSlot): boolean =>
  getMinutesAhead(date, start_time) >= FREE_CANCEL_MINUTES;

export const hasOverlap = (first: TimeSlot, second: TimeSlot): boolean => {
  const firstStart = toMinutes(first.start_time);
  const secondStart = toMinutes(second.start_time);

  return (
    first.date === second.date &&
    firstStart < secondStart + second.minutes &&
    secondStart < firstStart + first.minutes
  );
};

export const compareSlots = (first: TimeSlot, second: TimeSlot): number =>
  `${first.date}${first.start_time}`.localeCompare(`${second.date}${second.start_time}`);

export const countSlots = (startTime: string, endTime: string, minutes: number): number =>
  Math.max(0, Math.floor((toMinutes(endTime) - toMinutes(startTime)) / minutes));

export const isAvailableOn = (availability: Availability, date: string): boolean =>
  availability.available_date === date || availability.weekday === getWeekday(date);

const splitAvailability = (availability: Availability, date: string): TimeSlot[] => {
  const { start_time, end_time, session_minutes } = availability;

  return Array.from({ length: countSlots(start_time, end_time, session_minutes) }, (_, position) => ({
    date,
    start_time: toTimeString(toMinutes(start_time) + position * session_minutes),
    minutes: session_minutes,
  }));
};

export const getDaySlots = (availabilities: Availability[], date: string): TimeSlot[] =>
  availabilities
    .filter((availability) => isAvailableOn(availability, date))
    .flatMap((availability) => splitAvailability(availability, date))
    .filter((slot) => getMinutesAhead(slot.date, slot.start_time) > 0)
    .reduce<TimeSlot[]>((kept, slot) => (kept.some((other) => hasOverlap(other, slot)) ? kept : [...kept, slot]), [])
    .sort(compareSlots);

export const getFreeSlots = (availabilities: Availability[], booked: TimeSlot[], date: string): TimeSlot[] =>
  getDaySlots(availabilities, date).filter((slot) => !booked.some((session) => hasOverlap(session, slot)));
