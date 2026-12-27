import { expect } from '@playwright/test';
import { z } from 'zod';

import { callApi } from '../support/api';

const timeSchema = z.object({
  weekday: z.number().nullable(),
  available_date: z.string().nullable(),
  start_time: z.string().transform((time) => time.slice(0, 5)),
  end_time: z.string().transform((time) => time.slice(0, 5)),
  session_minutes: z.number(),
});

const availabilitySchema = z.object({ availabilities: z.array(timeSchema) });

const slotListSchema = z.array(z.object({ starts_at: z.string(), is_taken: z.boolean() }));

export const sessionSchema = z.object({
  id: z.uuid(),
  coach_user_id: z.uuid(),
  starts_at: z.string(),
  type: z.string(),
  status: z.string(),
  is_returned: z.boolean().nullable(),
});

const packPageSchema = z.object({
  items: z.array(
    z.object({ id: z.uuid(), coach_user_id: z.uuid(), sessions_left: z.number(), is_cancelled: z.boolean() }),
  ),
});

const personSchema = z.object({ id: z.uuid(), name: z.string() });

type AvailableTime = z.infer<typeof timeSchema>;
type Session = z.infer<typeof sessionSchema>;

const AVAILABILITY_PATH = '/coaches/me/availability';
const MANILA = 'Asia/Manila';

export const getPerson = (role: 'coach' | 'member') => callApi(role, '/auth/me', personSchema);

export const toDay = (moment: Date): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: MANILA, dateStyle: 'short' }).format(moment);

export const toClock = (moment: Date): string =>
  new Intl.DateTimeFormat('en-GB', { timeZone: MANILA, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(
    moment,
  );

export const toMoment = (day: string, time: string): Date => new Date(`${day}T${time}:00+08:00`);

export const toTimeLabel = (moment: Date): string =>
  new Intl.DateTimeFormat('en-US', { timeZone: MANILA, hour: 'numeric', minute: '2-digit' })
    .format(moment)
    .replace(/\s/g, ' ');

export const addDays = (days: number): string => toDay(new Date(Date.now() + days * 86_400_000));

export const createOnce = (day: string, start: string, end: string, minutes = 60): AvailableTime => ({
  weekday: null,
  available_date: day,
  start_time: start,
  end_time: end,
  session_minutes: minutes,
});

export const readAvailability = async (): Promise<AvailableTime[]> =>
  (await callApi('coach', AVAILABILITY_PATH, availabilitySchema)).availabilities;

const isSame = (first: AvailableTime, second: AvailableTime) =>
  first.weekday === second.weekday &&
  first.available_date === second.available_date &&
  first.start_time === second.start_time;

const saveAvailability = (availabilities: AvailableTime[]) =>
  callApi('coach', AVAILABILITY_PATH, availabilitySchema, { method: 'PUT', data: { availabilities } });

/** Other tests change the same coach at the same time, so this keeps their times and checks its own. */
export const openTime = (time: AvailableTime): Promise<void> =>
  expect(async () => {
    const saved = await readAvailability();

    if (!saved.some((other) => isSame(other, time))) await saveAvailability([...saved, time]);

    expect((await readAvailability()).some((other) => isSame(other, time))).toBe(true);
  }).toPass({ timeout: 15_000 });

/** Takes away only this time, so whatever the coach had before stays. */
export const closeTime = (time: AvailableTime): Promise<void> =>
  expect(async () => {
    const saved = await readAvailability();

    if (saved.some((other) => isSame(other, time))) {
      await saveAvailability(saved.filter((other) => !isSame(other, time)));
    }

    expect((await readAvailability()).some((other) => isSame(other, time))).toBe(false);
  }).toPass({ timeout: 15_000 });

export const readSlots = (coachId: string, day: string) =>
  callApi('member', `/coaches/${coachId}/slots?from_date=${day}&to_date=${day}`, slotListSchema);

export const readSessionAt = async (role: 'coach' | 'member', startsAt: Date): Promise<Session | undefined> => {
  const day = toDay(startsAt);
  const path = `/coaching-sessions?from_date=${day}&to_date=${day}&size=100`;
  const { items } = await callApi(role, path, z.object({ items: z.array(sessionSchema) }));
  const matches = items.filter((session) => Date.parse(session.starts_at) === startsAt.getTime());

  return matches.find((session) => session.status !== 'cancelled') ?? matches[0];
};

export const readPack = async () => {
  const [member, coach] = await Promise.all([getPerson('member'), getPerson('coach')]);
  const { items } = await callApi('member', `/members/${member.id}/coaching-packs?size=100`, packPageSchema);
  const packs = items.filter((pack) => pack.coach_user_id === coach.id && !pack.is_cancelled && pack.sessions_left > 0);
  const pack = packs.at(0);

  if (!pack) throw new Error('The sample member has no coaching pack with the sample coach. Run data.setup.ts first.');

  return { id: pack.id, coachId: coach.id, sessionsLeft: packs.reduce((sum, item) => sum + item.sessions_left, 0) };
};

export const reserve = async (startsAt: Date): Promise<Session> => {
  const { id, coachId } = await readPack();

  return callApi('member', '/coaching-sessions', sessionSchema, {
    method: 'POST',
    data: { coaching_pack_id: id, coach_user_id: coachId, starts_at: startsAt.toISOString(), type: 'Test session' },
  });
};

/** Gives the session back to the sample pack, so the pack does not run out. */
export const cancelLeftover = async (startsAt: Date): Promise<void> => {
  const session = await readSessionAt('coach', startsAt);

  if (session?.status !== 'scheduled') return;

  await callApi('coach', `/coaching-sessions/${session.id}/cancel`, sessionSchema, { method: 'POST' });
};
