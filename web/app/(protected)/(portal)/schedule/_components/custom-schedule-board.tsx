'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { formatWhen, getWeekDates, getWeekday } from '@/lib/coaching-dates';
import { formatDate } from '@/lib/format';
import type { SettledStatus } from '@/lib/session-results';
import type { AvailabilityForm, CoachClient, CoachSchedule, CoachSession } from '@/types/coaching';

import { getWeekDays } from '../_lib/week';
import CustomAvailabilityDialog from './custom-availability-dialog';
import CustomDayList from './custom-day-list';
import CustomSlotGrid from './custom-slot-grid';
import CustomWeekPicker from './custom-week-picker';

type CustomScheduleBoardProps = {
  weekStart: string;
  initialSchedule: CoachSchedule;
};

const updateSession = (
  schedule: CoachSchedule,
  session: CoachSession,
  status: CoachSession['status'],
  leftChange: number,
): CoachSchedule => ({
  ...schedule,
  sessions: schedule.sessions.map((item) => (item.id === session.id ? { ...item, status } : item)),
  clients: schedule.clients.map((client) =>
    client.id === session.client_id
      ? { ...client, sessions_left: Math.max(0, client.sessions_left + leftChange) }
      : client,
  ),
});

const CustomScheduleBoard = ({ weekStart, initialSchedule }: CustomScheduleBoardProps) => {
  const [schedule, setSchedule] = useState(initialSchedule);
  const days = getWeekDays(schedule, weekStart);
  const entries = days.flatMap((day) => day.entries);
  const bookedCount = entries.filter((entry) => entry.kind === 'booked').length;
  const daysOff = days.filter((day) => day.isOff).map((day) => formatDate(day.date, { weekday: 'long' }));

  const handleSettle = (session: CoachSession, client: CoachClient, status: SettledStatus) => {
    setSchedule((current) => updateSession(current, session, status, -1));
    toast.success(`Session marked ${status}`, {
      description: `${client.name}, ${formatWhen(session.date, session.start_time)}.`,
      duration: Infinity,
      action: {
        label: 'Undo',
        onClick: () => setSchedule((current) => updateSession(current, session, 'scheduled', 1)),
      },
    });
  };

  const handleCancel = (session: CoachSession, client: CoachClient) => {
    setSchedule((current) => updateSession(current, session, 'cancelled', 0));
    toast.success('Session cancelled', {
      description: `${client.name}, ${formatWhen(session.date, session.start_time)}. The session was given back.`,
    });
  };

  const handleSaveTimes = (form: AvailabilityForm) => {
    const dates = getWeekDates(weekStart).filter((date) => form.weekdays.includes(getWeekday(date)));

    setSchedule((current) => ({
      ...current,
      availabilities: [
        ...current.availabilities,
        ...dates.map((date) => ({
          id: `added-${current.availabilities.length}-${date}`,
          weekday: form.is_weekly ? getWeekday(date) : null,
          available_date: form.is_weekly ? null : date,
          start_time: form.start_time,
          end_time: form.end_time,
          session_minutes: form.session_minutes,
        })),
      ],
    }));
    toast.success('Available times saved', { description: 'Members can book the open times now.' });
  };

  return (
    <>
      <CustomPageHeader
        title="Schedule"
        description="Your coaching week. Open times are what members can book."
        actions={
          <div className="flex w-full flex-wrap gap-2 lg:w-auto lg:justify-end">
            <CustomWeekPicker weekStart={weekStart} />
            <CustomAvailabilityDialog onSave={handleSaveTimes} />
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
          {daysOff.length > 0 && <li>{daysOff.join(', ')} off</li>}
        </ul>
        <CustomSlotGrid days={days} onSettle={handleSettle} onCancel={handleCancel} />
        <CustomDayList days={days} onSettle={handleSettle} onCancel={handleCancel} />
        <p className="text-sm text-muted-foreground">
          Open a booked session to mark it done or missed, or to cancel it.
        </p>
      </div>
    </>
  );
};

export default CustomScheduleBoard;
