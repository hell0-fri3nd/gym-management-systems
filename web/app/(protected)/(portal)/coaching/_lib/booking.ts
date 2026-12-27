import { getWeekStart } from '@/lib/coaching-dates';
import { type MemberSession, type TimeSlot, toTimeSlot } from '@/lib/coaching-slots';
import { addDays } from '@/lib/format';
import type { Coach, CoachingPack, CoachingSession, Slot } from '@/types/coaching';

export type BookingSlot = TimeSlot & {
  isTaken: boolean;
};

export type PackSummary = {
  id: string | null;
  coachId: string;
  coachName: string;
  sessionsLeft: number;
  sessionCount: number;
};

const DAYS_SHOWN = 7;
const DEFAULT_SESSION_TYPE = 'Coaching';
const MAX_TYPE_LENGTH = 50;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export const getPackSummaries = (packs: CoachingPack[]): PackSummary[] => {
  const active = packs.filter((pack) => !pack.is_cancelled);
  const coachIds = [...new Set(active.map((pack) => pack.coach_user_id))];

  return coachIds
    .map((coachId) => {
      const own = active.filter((pack) => pack.coach_user_id === coachId);
      const usable = own.filter((pack) => pack.sessions_left > 0);
      const shown = usable.length > 0 ? usable : own.slice(-1);

      return {
        id: usable[0]?.id ?? null,
        coachId,
        coachName: own[0]?.coach_name ?? 'your coach',
        sessionsLeft: sum(shown.map((pack) => pack.sessions_left)),
        sessionCount: sum(shown.map((pack) => pack.session_count)),
      };
    })
    .sort((first, second) => Number(second.sessionsLeft > 0) - Number(first.sessionsLeft > 0));
};

export const describePack = (pack: PackSummary | undefined): string => {
  if (!pack) return 'No coaching pack yet.';

  const left = `${pack.sessionsLeft} ${pack.sessionsLeft === 1 ? 'session' : 'sessions'} left`;

  return `${left} of ${pack.sessionCount}, with ${pack.coachName}.`;
};

export const pickCoach = (coaches: Coach[], packs: PackSummary[], coachId: string | undefined): Coach | undefined => {
  const findCoach = (id: string | undefined) => coaches.find((coach) => coach.id === id);

  return findCoach(coachId) ?? findCoach(packs[0]?.coachId) ?? coaches[0];
};

export const getSessionType = ({ specialty }: Coach): string =>
  specialty && specialty.length <= MAX_TYPE_LENGTH ? specialty : DEFAULT_SESSION_TYPE;

export const getBookingRange = (day: string | undefined, today: string): { from_date: string; to_date: string } => {
  const isFar = day !== undefined && day >= addDays(today, DAYS_SHOWN);
  const from = isFar ? getWeekStart(day) : today;

  return { from_date: from, to_date: addDays(from, DAYS_SHOWN - 1) };
};

export const toBookingSlots = (slots: Slot[]): BookingSlot[] =>
  slots.map((slot) => ({ ...toTimeSlot(slot), isTaken: slot.is_taken }));

export const pickDay = (slots: BookingSlot[], day: string | undefined, today: string): string =>
  day && day >= today ? day : (slots.find((slot) => !slot.isTaken)?.date ?? today);

export const getDays = (slots: BookingSlot[], selectedDay: string): string[] =>
  [...new Set([...slots.map((slot) => slot.date), selectedDay])].sort();

export const toMemberSession = (session: CoachingSession): MemberSession => ({
  ...toTimeSlot(session),
  id: session.id,
  coach_name: session.coach_name ?? 'Your coach',
  type: session.type,
  status: session.status,
  is_returned: session.is_returned,
});
