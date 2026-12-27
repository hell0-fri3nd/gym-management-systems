import { toGymDate } from '@/lib/clock';
import type { SessionStatus } from '@/types/coaching';

const FREE_CANCEL_MS = 12 * 60 * 60 * 1000;
const MINUTE_MS = 60_000;

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Manila',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

type Start = {
  starts_at: string;
};

type Period = Start & {
  ends_at: string;
};

export type TimeSlot = Start & {
  date: string;
  start_time: string;
  minutes: number;
};

export type MemberSession = TimeSlot & {
  id: string;
  coach_name: string;
  type: string;
  status: SessionStatus;
  is_returned: boolean | null;
};

export const toTimeSlot = ({ starts_at, ends_at }: Period): TimeSlot => ({
  starts_at,
  date: toGymDate(starts_at),
  start_time: timeFormat.format(new Date(starts_at)),
  minutes: Math.round((Date.parse(ends_at) - Date.parse(starts_at)) / MINUTE_MS),
});

export const hasStarted = ({ starts_at }: Start, now: string): boolean => Date.parse(starts_at) <= Date.parse(now);

export const isUpcoming = (session: Start & { status: SessionStatus }, now: string): boolean =>
  session.status === 'scheduled' && !hasStarted(session, now);

export const canReturnSession = ({ starts_at }: Start, now: string): boolean =>
  Date.parse(starts_at) - Date.parse(now) >= FREE_CANCEL_MS;

export const compareSlots = (first: Start, second: Start): number =>
  Date.parse(first.starts_at) - Date.parse(second.starts_at);

export const getNow = (): string => new Date().toISOString();
