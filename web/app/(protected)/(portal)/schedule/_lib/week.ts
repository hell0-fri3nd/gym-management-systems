import { getWeekDates } from '@/lib/coaching-dates';
import { compareSlots, getFreeSlots, isAvailableOn } from '@/lib/coaching-slots';
import type { CoachClient, CoachSchedule, CoachSession, TimeSlot } from '@/types/coaching';

export type SlotEntry =
  | { kind: 'booked'; slot: CoachSession; client: CoachClient }
  | { kind: 'open'; slot: TimeSlot };

export type ScheduleDay = {
  date: string;
  isOff: boolean;
  entries: SlotEntry[];
};

export const getWeekDays = (
  { availabilities, sessions, clients }: CoachSchedule,
  weekStart: string,
): ScheduleDay[] => {
  const active = sessions.filter((session) => session.status !== 'cancelled');

  return getWeekDates(weekStart).map((date) => {
    const booked = active
      .filter((session) => session.date === date)
      .flatMap((slot): SlotEntry[] => {
        const client = clients.find(({ id }) => id === slot.client_id);

        return client ? [{ kind: 'booked', slot, client }] : [];
      });
    const open = getFreeSlots(availabilities, active, date).map((slot): SlotEntry => ({ kind: 'open', slot }));

    return {
      date,
      isOff: booked.length === 0 && !availabilities.some((availability) => isAvailableOn(availability, date)),
      entries: [...booked, ...open].sort((first, second) => compareSlots(first.slot, second.slot)),
    };
  });
};
