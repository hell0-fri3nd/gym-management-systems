'use client';

import { useState } from 'react';
import { CalendarX2 } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import type { TimeSlot } from '@/lib/coaching-slots';
import { formatDate } from '@/lib/format';
import type { AvailableTime, CoachClient } from '@/types/coaching';

import type { ScheduleDay } from '../_lib/week';
import CustomAddSessionDialog from './custom-add-session-dialog';
import CustomAvailabilityDialog from './custom-availability-dialog';
import CustomDayList from './custom-day-list';
import CustomSlotGrid from './custom-slot-grid';
import CustomWeekPicker from './custom-week-picker';

type CustomScheduleBoardProps = {
  coachId: string;
  weekStart: string;
  today: string;
  now: string;
  days: ScheduleDay[];
  clients: CoachClient[];
  availabilities: AvailableTime[];
};

const CustomScheduleBoard = ({
  coachId,
  weekStart,
  today,
  now,
  days,
  clients,
  availabilities,
}: CustomScheduleBoardProps) => {
  const [chosenSlot, setChosenSlot] = useState<TimeSlot | null>(null);
  const entries = days.flatMap((day) => day.entries);
  const bookedCount = entries.filter((entry) => entry.kind === 'booked').length;
  const daysOff = days.filter((day) => day.isOff).map((day) => formatDate(day.date, { weekday: 'long' }));

  return (
    <>
      <CustomPageHeader
        title="Schedule"
        description="Your coaching week. Open times are what members can book."
        actions={
          <div className="flex w-full flex-wrap gap-2 lg:w-auto lg:justify-end">
            <CustomWeekPicker weekStart={weekStart} today={today} />
            <CustomAvailabilityDialog weekStart={weekStart} today={today} availabilities={availabilities} />
          </div>
        }
      />
      <div className="flex flex-col gap-4">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-3.5 rounded-sm bg-chart-2" />
            Booked, {bookedCount}
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-3.5 rounded-sm border border-dashed border-muted-foreground" />
            Open, {entries.length - bookedCount}
          </li>
          {daysOff.length > 0 && entries.length > 0 && <li>{daysOff.join(', ')} off</li>}
        </ul>
        {entries.length === 0 ? (
          <CustomEmptyState
            icon={CalendarX2}
            title="No sessions or open times this week"
            hint="Set your available times so members can book you."
          />
        ) : (
          <>
            <CustomSlotGrid days={days} now={now} onAdd={setChosenSlot} />
            <CustomDayList days={days} today={today} now={now} onAdd={setChosenSlot} />
            <p className="text-sm text-muted-foreground">
              Open a booked session to mark it done or missed, or to cancel it. Open a free time to add a session for a
              client.
            </p>
          </>
        )}
      </div>
      <CustomAddSessionDialog
        key={chosenSlot?.starts_at}
        coachId={coachId}
        slot={chosenSlot}
        clients={clients}
        onClose={() => setChosenSlot(null)}
      />
    </>
  );
};

export default CustomScheduleBoard;
