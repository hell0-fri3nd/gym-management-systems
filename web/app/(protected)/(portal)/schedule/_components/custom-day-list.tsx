'use client';

import { useState } from 'react';

import CustomDayPicker from '@/components/custom/custom-day-picker';
import { formatDay } from '@/lib/coaching-dates';

import type { ScheduleDay } from '../_lib/week';
import type { SessionActions } from './custom-session-dialog';
import CustomSlot from './custom-slot';

type CustomDayListProps = SessionActions & {
  days: ScheduleDay[];
};

const TUESDAY_POSITION = 1;

const CustomDayList = ({ days, onSettle, onCancel }: CustomDayListProps) => {
  const [position, setPosition] = useState(TUESDAY_POSITION);
  const day = days[position];

  if (!day) return null;

  return (
    <div className="flex flex-col gap-4 lg:hidden">
      <CustomDayPicker
        dates={days.map(({ date }) => date)}
        selectedDate={day.date}
        onSelect={(date) => setPosition(days.findIndex((option) => option.date === date))}
      />
      <h2 className="text-sm font-medium">{formatDay(day.date)}</h2>
      {day.entries.length === 0 && (
        <p className="text-sm text-muted-foreground">No sessions or open times on this day.</p>
      )}
      <ul className="flex flex-col gap-2">
        {day.entries.map((entry) => (
          <li key={entry.slot.start_time}>
            <CustomSlot entry={entry} layout="row" onSettle={onSettle} onCancel={onCancel} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CustomDayList;
