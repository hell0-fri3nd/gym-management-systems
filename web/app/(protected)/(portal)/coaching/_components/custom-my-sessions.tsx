'use client';

import Link from 'next/link';
import { CalendarDays } from 'lucide-react';

import CustomCancelSession from '@/components/custom/custom-cancel-session';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';
import { formatDay, formatTime, formatWhen } from '@/lib/coaching-dates';
import { canReturnSession, compareSlots } from '@/lib/coaching-slots';
import { SESSION_RESULTS } from '@/lib/session-results';
import type { MemberCoaching, MemberSession } from '@/types/coaching';

import CustomSessionTable from './custom-session-table';

type CustomMySessionsProps = {
  coaching: MemberCoaching;
  onCancel: (session: MemberSession) => void;
};

const CustomMySessions = ({ coaching, onCancel }: CustomMySessionsProps) => {
  const ordered = [...coaching.sessions].sort(compareSlots);
  const upcoming = ordered.filter((session) => session.status === 'scheduled');
  const past = ordered.filter((session) => session.status !== 'scheduled').reverse();

  const getCoachName = (coachId: string) => coaching.coaches.find(({ id }) => id === coachId)?.name ?? 'Coach';

  const getCancelNote = (session: MemberSession) => {
    const start = `It starts at ${formatTime(session.start_time)} with ${getCoachName(session.coach_id)}.`;

    return canReturnSession(session)
      ? `${start} You are cancelling 12 hours or more before, so you get the session back.`
      : `${start} That is less than 12 hours away, so the session counts as used and you don't get it back.`;
  };

  const renderResult = (session: MemberSession) => {
    const { label, tone } = SESSION_RESULTS[session.status];
    const cancelledLabel = session.is_returned ? 'Cancelled, given back' : 'Cancelled, used';

    return (
      <CustomStatusBadge
        appearance="plain"
        tone={tone}
        label={session.status === 'cancelled' ? cancelledLabel : label}
      />
    );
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
            getCoachName={getCoachName}
            lastColumn={<span className="sr-only">Actions</span>}
            renderLast={(session) => (
              <CustomCancelSession
                title={`Cancel your session on ${formatDay(session.date)}?`}
                description={getCancelNote(session)}
                onConfirm={() => onCancel(session)}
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
        <CustomSessionTable
          sessions={past}
          getCoachName={getCoachName}
          lastColumn="Result"
          renderLast={renderResult}
        />
        <p className="text-xs text-muted-foreground">
          Missed sessions count as used. Talk to your coach if that seems wrong.
        </p>
      </CustomSection>
    </>
  );
};

export default CustomMySessions;
