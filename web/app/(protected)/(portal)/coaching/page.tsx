import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Dumbbell } from 'lucide-react';
import { z } from 'zod';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomPager from '@/components/custom/custom-pager';
import { coachingData, SESSION_PAGE_SIZE } from '@/data/coaching';
import { getGymToday } from '@/lib/clock';
import { getNow, isUpcoming } from '@/lib/coaching-slots';
import { requireRole } from '@/lib/session';
import { calendarDaySchema } from '@/types/coaching';

import CustomBookSession from './_components/custom-book-session';
import CustomMySessions from './_components/custom-my-sessions';
import {
  describePack,
  getBookingRange,
  getPackSummaries,
  pickCoach,
  toBookingSlots,
  toMemberSession,
} from './_lib/booking';

export const metadata: Metadata = { title: 'Coaching' };

const searchSchema = z.object({
  tab: z.enum(['book', 'sessions']).catch('book'),
  coach: z.uuid().optional().catch(undefined),
  day: calendarDaySchema.optional().catch(undefined),
  page: z.coerce.number().int().positive().catch(1),
});

const CoachingPage = async ({ searchParams }: PageProps<'/coaching'>) => {
  const user = await requireRole('/coaching');
  const { tab, coach: coachId, day, page } = searchSchema.parse(await searchParams);
  const isBooking = tab === 'book';
  const today = getGymToday();
  const now = getNow();

  const [savedPacks, coaches, booked, history] = await Promise.all([
    coachingData.listPacks(user.id),
    coachingData.listCoaches(),
    isBooking ? [] : coachingData.listBookedSessions(user.id, today),
    isBooking ? null : coachingData.listMemberSessionPage(user.id, page),
  ]);

  if (history && history.items.length === 0 && history.total > 0) {
    redirect(`/coaching?tab=sessions&page=${Math.ceil(history.total / SESSION_PAGE_SIZE)}`);
  }

  const upcoming = booked.filter((session) => isUpcoming(session, now));
  const packs = getPackSummaries(savedPacks);
  const coach = pickCoach(coaches, packs, coachId);
  const canBook = isBooking && packs.length > 0 && coach !== undefined;
  const slots = canBook ? await coachingData.listSlots(coach.id, getBookingRange(day, today)) : [];

  return (
    <>
      <CustomPageHeader
        title="Coaching"
        description={describePack(packs.find((pack) => pack.coachId === coach?.id && pack.id) ?? packs[0])}
      />
      <CustomLinkTabs
        label="Coaching"
        tabs={[
          { label: 'Book a session', href: '/coaching', isActive: isBooking },
          { label: 'My sessions', href: '/coaching?tab=sessions', isActive: !isBooking },
        ]}
      />
      {history && (
        <CustomMySessions
          upcoming={upcoming.map(toMemberSession)}
          past={history.items.filter((session) => !isUpcoming(session, now)).map(toMemberSession)}
          hasHistory={history.total > upcoming.length}
          now={now}
          pager={
            <CustomPager
              label="Session pages"
              path="/coaching"
              params={{ tab: 'sessions' }}
              page={page}
              size={SESSION_PAGE_SIZE}
              total={history.total}
            />
          }
        />
      )}
      {canBook && (
        <CustomBookSession
          coaches={coaches}
          coach={coach}
          packs={packs}
          slots={toBookingSlots(slots)}
          day={day}
          today={today}
          now={now}
        />
      )}
      {isBooking && !canBook && (
        <CustomEmptyState
          icon={Dumbbell}
          title={packs.length === 0 ? 'No coaching pack yet' : 'No coaches right now'}
          hint={
            packs.length === 0
              ? 'Buy a coaching pack at the front desk, then book your sessions here.'
              : 'Ask the front desk about your sessions.'
          }
        />
      )}
    </>
  );
};

export default CoachingPage;
