'use client';

import { formatHour, getHour } from '@/lib/coaching-dates';
import { formatDate } from '@/lib/format';

import type { ScheduleDay, SlotEntry } from '../_lib/week';
import type { SessionActions } from './custom-session-dialog';
import CustomSlot from './custom-slot';

type CustomSlotGridProps = SessionActions & {
  days: ScheduleDay[];
};

const FIRST_HOUR = 7;
const LAST_HOUR = 18;

const getHours = (days: ScheduleDay[]) => {
  const used = days.flatMap((day) => day.entries.map((entry) => getHour(entry.slot.start_time)));
  const first = Math.min(FIRST_HOUR, ...used);
  const last = Math.max(LAST_HOUR, ...used);

  return Array.from({ length: last - first + 1 }, (_, position) => first + position);
};

const getHourEntries = (entries: SlotEntry[], hour: number) =>
  entries.filter((entry) => getHour(entry.slot.start_time) === hour);

const CustomSlotGrid = ({ days, onSettle, onCancel }: CustomSlotGridProps) => (
  <table className="hidden w-full table-fixed border-separate border-spacing-1 lg:table">
    <caption className="sr-only">Booked and open times this week</caption>
    <thead>
      <tr>
        <td className="w-14" />
        {days.map(({ date }) => (
          <th key={date} scope="col" className="pb-2 text-center">
            <span className="block text-xs font-normal text-muted-foreground">
              {formatDate(date, { weekday: 'short' })}
            </span>
            <span className="block text-sm font-semibold tabular-nums">{formatDate(date, { day: 'numeric' })}</span>
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {getHours(days).map((hour) => (
        <tr key={hour} className="h-12">
          <th scope="row" className="pt-2 text-left align-top text-xs font-normal whitespace-nowrap text-muted-foreground">
            {formatHour(hour)}
          </th>
          {days.map(({ date, entries }) => (
            <td key={date} className="p-0 align-top">
              <div className="flex flex-col gap-1">
                {getHourEntries(entries, hour).map((entry) => (
                  <CustomSlot
                    key={entry.slot.start_time}
                    entry={entry}
                    layout="cell"
                    onSettle={onSettle}
                    onCancel={onCancel}
                  />
                ))}
              </div>
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

export default CustomSlotGrid;
