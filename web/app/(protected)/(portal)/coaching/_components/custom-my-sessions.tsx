'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import { toast } from 'sonner';

import { cancelReservation } from '@/actions/coaching';
import CustomCancelSession from '@/components/custom/custom-cancel-session';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import CustomSessionResult from '@/components/custom/custom-session-result';
import { Button } from '@/components/ui/button';
import { formatDay, formatTime, formatWhen } from '@/lib/coaching-dates';
import { canReturnSession, type MemberSession } from '@/lib/coaching-slots';

import CustomSessionTable from './custom-session-table';

type CustomMySessionsProps = {
  upcoming: MemberSession[];
  past: MemberSession[];
  hasHistory: boolean;
  now: string;
  pager: ReactNode;
};

const handleCancel = async (session: MemberSession) => {
  const result = await cancelReservation(session.id);

  if (!result.ok) {
    toast.error("Couldn't cancel the session", { description: result.error, duration: Infinity });
    return;
  }

  toast.success('Session cancelled', {
    description: result.data.isReturned ? 'You got the session back.' : 'It counts as used.',
  });
};

const CustomMySessions = ({ upcoming, past, hasHistory, now, pager }: CustomMySessionsProps) => {
  const getCancelNote = (session: MemberSession) => {
    const start = `It starts at ${formatTime(session.start_time)} with ${session.coach_name}.`;

    return canReturnSession(session, now)
      ? `${start} You are cancelling 12 hours or more before, so you get the session back.`
      : `${start} That is less than 12 hours away, so the session counts as used and you don't get it back.`;
  };

  return (
    <>
      <CustomSection title="Coming up">
        {upcoming.length === 0 ? (
          <CustomEmptyState
            icon={CalendarDays}
            title="No sessions coming up"
            hint="Pick a coach, a day and an open time."
            action={
              <Button asChild>
                <Link href="/coaching">Book a session</Link>
              </Button>
            }
          />
        ) : (
          <CustomSessionTable
            sessions={upcoming}
            lastColumn={<span className="sr-only">Actions</span>}
            renderLast={(session) => (
              <CustomCancelSession
                title={`Cancel your session on ${formatDay(session.date)}?`}
                description={getCancelNote(session)}
                onConfirm={() => handleCancel(session)}
              >
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Cancel ${formatWhen(session.date, session.start_time)}`}
                >
                  Cancel
                </Button>
              </CustomCancelSession>
            )}
          />
        )}
      </CustomSection>
      <CustomSection title="Past">
        {past.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {hasHistory
              ? 'No past sessions on this page. Older ones are on the next page.'
              : 'Your finished and cancelled sessions show here.'}
          </p>
        ) : (
          <CustomSessionTable
            sessions={past}
            lastColumn="Result"
            renderLast={(session) => <CustomSessionResult session={session} />}
          />
        )}
        {pager}
        <p className="text-xs text-muted-foreground">
          Missed sessions count as used. Talk to your coach if that seems wrong.
        </p>
      </CustomSection>
    </>
  );
};

export default CustomMySessions;
