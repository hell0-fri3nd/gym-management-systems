import type { Metadata } from 'next';
import { z } from 'zod';

import { coachingData } from '@/data/coaching';
import { getGymToday } from '@/lib/clock';
import { getWeekStart } from '@/lib/coaching-dates';
import { getNow } from '@/lib/coaching-slots';
import { addDays } from '@/lib/format';
import { requireRole } from '@/lib/session';
import { calendarDaySchema } from '@/types/coaching';

import CustomScheduleBoard from './_components/custom-schedule-board';
import { getWeekDays } from './_lib/week';

export const metadata: Metadata = { title: 'Schedule' };

const searchSchema = z.object({ week: calendarDaySchema.optional().catch(undefined) });

const SchedulePage = async ({ searchParams }: PageProps<'/schedule'>) => {
  const user = await requireRole('/schedule');
  const { week } = searchSchema.parse(await searchParams);
  const today = getGymToday();
  const weekStart = getWeekStart(week ?? today);
  const range = { from_date: weekStart, to_date: addDays(weekStart, 6) };

  const [sessions, slots, clients, availabilities] = await Promise.all([
    coachingData.listSessionsBetween(range),
    coachingData.listSlots(user.id, range),
    coachingData.listClients(),
    coachingData.getAvailability(),
  ]);
  const ownSessions = sessions.filter((session) => session.coach_user_id === user.id);

  return (
    <CustomScheduleBoard
      key={weekStart}
      coachId={user.id}
      weekStart={weekStart}
      today={today}
      now={getNow()}
      days={getWeekDays({ weekStart, today, sessions: ownSessions, slots, clients, availabilities })}
      clients={clients}
      availabilities={availabilities}
    />
  );
};

export default SchedulePage;
