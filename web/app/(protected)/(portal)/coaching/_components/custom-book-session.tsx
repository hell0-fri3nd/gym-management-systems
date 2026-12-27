'use client';

import { useState } from 'react';
import { CalendarX2 } from 'lucide-react';

import CustomDayPicker from '@/components/custom/custom-day-picker';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import { formatDay, getWeekDates, getWeekStart } from '@/lib/coaching-dates';
import { getDaySlots, hasOverlap, isAvailableOn } from '@/lib/coaching-slots';
import { SAMPLE_TODAY } from '@/lib/format';
import type { BookableCoach, MemberCoaching, TimeSlot } from '@/types/coaching';

import CustomCoachPicker from './custom-coach-picker';
import CustomMoreDates from './custom-more-dates';
import CustomReserveDialog from './custom-reserve-dialog';
import CustomTimeSlots from './custom-time-slots';

type CustomBookSessionProps = {
  coaching: MemberCoaching;
  onReserve: (coach: BookableCoach, slot: TimeSlot) => void;
};

const CustomBookSession = ({ coaching, onReserve }: CustomBookSessionProps) => {
  const [coachId, setCoachId] = useState(coaching.pack.coach_id);
  const [date, setDate] = useState('2026-12-29');
  const coach = coaching.coaches.find(({ id }) => id === coachId);

  if (!coach) return null;

  const ownSessions = coaching.sessions.filter((session) => session.status === 'scheduled');
  const taken = [...coach.taken, ...ownSessions];
  const slots = getDaySlots(coach.availabilities, date).map((slot) => ({
    ...slot,
    isTaken: taken.some((other) => hasOverlap(other, slot)),
  }));
  const dates = getWeekDates(getWeekStart(date)).filter(
    (option) =>
      option === date ||
      (option >= SAMPLE_TODAY && coach.availabilities.some((availability) => isAvailableOn(availability, option))),
  );

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <CustomCoachPicker coaches={coaching.coaches} selectedId={coachId} onSelect={setCoachId} />
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">Day</h2>
        <CustomDayPicker dates={dates} selectedDate={date} onSelect={setDate}>
          <CustomMoreDates selectedDate={date} onSelect={setDate} />
        </CustomDayPicker>
      </section>
      <section className="flex flex-col gap-3">
        <h2 aria-live="polite" className="text-sm font-medium">
          Open times on {formatDay(date)}
        </h2>
        {slots.length === 0 && (
          <CustomEmptyState
            icon={CalendarX2}
            title="No open times on this day"
            hint={`Pick another day to see when ${coach.name} is free.`}
          />
        )}
        <CustomTimeSlots
          slots={slots}
          renderOpen={(slot, button) => (
            <CustomReserveDialog
              coach={coach}
              slot={slot}
              sessionsLeft={coaching.pack.sessions_left}
              onReserve={() => onReserve(coach, slot)}
            >
              {button}
            </CustomReserveDialog>
          )}
        />
      </section>
    </div>
  );
};

export default CustomBookSession;
