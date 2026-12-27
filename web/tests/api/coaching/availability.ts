import { z } from 'zod';

import { read } from '../support/client';

import { addMinutes, getWeekday, MINUTE_MS, toClock, toDay } from './clock';
import { availabilitySchema, type AvailableTime, type Session, slotSchema } from './schemas';

type OnceOptions = {
  startsAt: Date;
  minutes: number;
  sessionMinutes: number;
};

type TimeSearch = {
  from: Date;
  until: Date;
  minutes: number;
  saved: readonly AvailableTime[];
  booked?: readonly Session[];
};

const AVAILABILITY_PATH = '/coaches/me/availability';
const STEP_MINUTES = 15;

const kept: { times?: AvailableTime[] } = {};

export const readAvailability = async (): Promise<AvailableTime[]> =>
  (await read('coach', 'GET', AVAILABILITY_PATH, availabilitySchema)).availabilities;

export const saveAvailability = async (availabilities: readonly AvailableTime[]): Promise<AvailableTime[]> =>
  (await read('coach', 'PUT', AVAILABILITY_PATH, availabilitySchema, { data: { availabilities } })).availabilities;

export const keepAvailability = async (): Promise<AvailableTime[]> => {
  kept.times = await readAvailability();

  return kept.times;
};

export const restoreAvailability = async (): Promise<void> => {
  if (!kept.times) return;

  await saveAvailability(kept.times);
  kept.times = undefined;
};

export const createOnce = ({ startsAt, minutes, sessionMinutes }: OnceOptions): AvailableTime => ({
  weekday: null,
  available_date: toDay(startsAt),
  start_time: `${toClock(startsAt)}:00`,
  end_time: `${toClock(addMinutes(startsAt, minutes))}:00`,
  session_minutes: sessionMinutes,
});

export const readSlots = (coachId: string, from: string, to = from) =>
  read('member', 'GET', `/coaches/${coachId}/slots?from_date=${from}&to_date=${to}`, z.array(slotSchema));

const isFree = (startsAt: Date, { minutes, saved, booked = [] }: TimeSearch): boolean => {
  const endsAt = addMinutes(startsAt, minutes);
  const day = toDay(startsAt);

  if (toDay(endsAt) !== day) return false;

  const start = `${toClock(startsAt)}:00`;
  const end = `${toClock(endsAt)}:00`;
  const isOffered = saved.some(
    (time) =>
      (time.available_date === day || time.weekday === getWeekday(day)) &&
      time.start_time < end &&
      start < time.end_time,
  );
  const isBooked = booked.some(
    (session) => Date.parse(session.starts_at) < endsAt.getTime() && startsAt.getTime() < Date.parse(session.ends_at),
  );

  return !isOffered && !isBooked;
};

export const findFreeTime = (search: TimeSearch): Date | undefined => {
  const step = STEP_MINUTES * MINUTE_MS;
  const first = Math.ceil(search.from.getTime() / step) * step;
  const count = Math.floor((search.until.getTime() - first) / step) + 1;

  return Array.from({ length: Math.max(count, 0) }, (_, index) => new Date(first + index * step)).find((startsAt) =>
    isFree(startsAt, search),
  );
};
