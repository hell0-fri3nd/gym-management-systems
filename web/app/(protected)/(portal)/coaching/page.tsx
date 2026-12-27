import type { Metadata } from 'next';
import { z } from 'zod';

import { coachingData } from '@/data/coaching';
import { requireRole } from '@/lib/session';

import CustomMemberCoaching from './_components/custom-member-coaching';

export const metadata: Metadata = { title: 'Coaching' };

const searchSchema = z.object({ tab: z.enum(['book', 'sessions']).catch('book') });

const CoachingPage = async ({ searchParams }: PageProps<'/coaching'>) => {
  await requireRole('/coaching');

  const { tab } = searchSchema.parse(await searchParams);
  const coaching = await coachingData.getMemberCoaching();

  return <CustomMemberCoaching tab={tab} initialCoaching={coaching} />;
};

export default CoachingPage;
