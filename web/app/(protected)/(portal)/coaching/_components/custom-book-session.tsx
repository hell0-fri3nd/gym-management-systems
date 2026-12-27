'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarX2 } from 'lucide-react';

import CustomDayPicker from '@/components/custom/custom-day-picker';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import { formatDay } from '@/lib/coaching-dates';
import { toQueryString } from '@/lib/query';
import { cn } from '@/lib/utils';
import type { Coach } from '@/types/coaching';

import { type BookingSlot, getDays, type PackSummary, pickDay } from '../_lib/booking';
import CustomCoachPicker from './custom-coach-picker';
import CustomMoreDates from './custom-more-dates';
import CustomReserveDialog from './custom-reserve-dialog';
import CustomTimeSlots from './custom-time-slots';

type CustomBookSessionProps = {
  coaches: Coach[];
  coach: Coach;
  packs: PackSummary[];
  slots: BookingSlot[];
  day: string | undefined;
  today: string;
  now: string;
};

const CustomBookSession = ({ coaches, coach, packs, slots, day, today, now }: CustomBookSessionProps) => {
  const router = useRouter();
  const [isLoading, startLoading] = useTransition();
  const date = pickDay(slots, day, today);
  const daySlots = slots.filter((slot) => slot.date === date);

  const handleOpen = (coachId: string, nextDay: string | undefined) =>
    startLoading(() =>
      router.push(`/coaching${toQueryString({ coach: coachId, day: nextDay })}`, { scroll: false }),
    );

  const handleSelectDay = (nextDay: string) => handleOpen(coach.id, nextDay);

  return (
    <div aria-busy={isLoading} className={cn('flex max-w-2xl flex-col gap-8', isLoading && 'opacity-60')}>
      <CustomCoachPicker coaches={coaches} selectedId={coach.id} onSelect={(id) => handleOpen(id, day)} />
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">Day</h2>
        <CustomDayPicker dates={getDays(slots, date)} selectedDate={date} onSelect={handleSelectDay}>
          <CustomMoreDates selectedDate={date} today={today} onSelect={handleSelectDay} />
        </CustomDayPicker>
      </section>
      <section className="flex flex-col gap-3">
        <h2 aria-live="polite" className="text-sm font-medium">
          Open times on {formatDay(date)}
        </h2>
        {daySlots.length === 0 && (
          <CustomEmptyState
            icon={CalendarX2}
            title="No open times on this day"
            hint={`Pick another day to see when ${coach.name} is free.`}
          />
        )}
        <CustomTimeSlots
          slots={daySlots}
          renderOpen={(slot, button) => (
            <CustomReserveDialog coach={coach} packs={packs} slot={slot} now={now}>
              {button}
            </CustomReserveDialog>
          )}
        />
      </section>
    </div>
  );
};

export default CustomBookSession;
