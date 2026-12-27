import { toGymDate } from '@/lib/clock';
import { isAvailableOn } from '@/lib/coaching-availability';
import { getWeekDates } from '@/lib/coaching-dates';
import { compareSlots, type TimeSlot, toTimeSlot } from '@/lib/coaching-slots';
import type { AvailableTime, CoachClient, CoachingSession, SessionStatus, Slot } from '@/types/coaching';

export type ScheduleSession = TimeSlot & {
  id: string;
  member_name: string;
  type: string;
  status: SessionStatus;
  booked_on: string;
  sessions_left: number | null;
  membership_status: CoachClient['membership_status'];
};

export type SlotEntry = { kind: 'booked'; slot: ScheduleSession } | { kind: 'open'; slot: TimeSlot };

export type ScheduleDay = {
  date: string;
  isOff: boolean;
  entries: SlotEntry[];
};

type Week = {
  weekStart: string;
  today: string;
  sessions: CoachingSession[];
  slots: Slot[];
  clients: CoachClient[];
  availabilities: AvailableTime[];
};

const toScheduleSession = (session: CoachingSession, clients: CoachClient[]): ScheduleSession => {
  const client = clients.find(({ member_user_id }) => member_user_id === session.member_user_id);

  return {
    ...toTimeSlot(session),
    id: session.id,
    member_name: session.member_name ?? 'Former member',
    type: session.type,
    status: session.status,
    booked_on: toGymDate(session.created_at),
    sessions_left: client?.sessions_left ?? null,
    membership_status: client?.membership_status ?? null,
  };
};

export const getWeekDays = ({ weekStart, today, sessions, slots, clients, availabilities }: Week): ScheduleDay[] => {
  const booked = sessions
    .filter((session) => session.status !== 'cancelled')
    .map((session): SlotEntry => ({ kind: 'booked', slot: toScheduleSession(session, clients) }));
  const open = slots
    .filter((slot) => !slot.is_taken)
    .map((slot): SlotEntry => ({ kind: 'open', slot: toTimeSlot(slot) }));
  const entries = [...booked, ...open].sort((first, second) => compareSlots(first.slot, second.slot));

  return getWeekDates(weekStart).map((date) => {
    const dayEntries = entries.filter((entry) => entry.slot.date === date);

    return {
      date,
      isOff: date >= today && dayEntries.length === 0 && !availabilities.some((time) => isAvailableOn(time, date)),
      entries: dayEntries,
    };
  });
};
