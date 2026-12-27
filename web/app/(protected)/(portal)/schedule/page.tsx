import type { Metadata } from 'next';
import { z } from 'zod';

import { coachingData } from '@/data/coaching';
import { getWeekStart } from '@/lib/coaching-dates';
import { requireRole } from '@/lib/session';

import CustomScheduleBoard from './_components/custom-schedule-board';

export const metadata: Metadata = { title: 'Schedule' };

const searchSchema = z.object({ week: z.iso.date().catch('2026-12-28') });

const SchedulePage = async ({ searchParams }: PageProps<'/schedule'>) => {
  await requireRole('/schedule');

  const { week } = searchSchema.parse(await searchParams);
  const schedule = await coachingData.getCoachSchedule();

  return <CustomScheduleBoard weekStart={getWeekStart(week)} initialSchedule={schedule} />;
};

export default SchedulePage;
