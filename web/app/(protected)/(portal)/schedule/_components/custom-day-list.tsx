'use client';

import { useState } from 'react';

import CustomDayPicker from '@/components/custom/custom-day-picker';
import { formatDay } from '@/lib/coaching-dates';
import type { TimeSlot } from '@/lib/coaching-slots';

import type { ScheduleDay } from '../_lib/week';
import CustomSlot from './custom-slot';

type CustomDayListProps = {
  days: ScheduleDay[];
  today: string;
  now: string;
  onAdd: (slot: TimeSlot) => void;
};

const CustomDayList = ({ days, today, now, onAdd }: CustomDayListProps) => {
  const [position, setPosition] = useState(() => Math.max(0, days.findIndex(({ date }) => date === today)));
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
          <li key={entry.slot.starts_at}>
            <CustomSlot entry={entry} layout="row" now={now} onAdd={onAdd} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CustomDayList;
