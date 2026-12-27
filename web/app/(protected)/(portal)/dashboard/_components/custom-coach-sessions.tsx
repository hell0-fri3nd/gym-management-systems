'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { completeSession } from '@/actions/coaching';
import CustomStatusBadge, { type StatusTone } from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import type { CoachSessionRow } from '../_lib/coach-sessions';

type CustomCoachSessionsProps = {
  sessions: CoachSessionRow[];
};

const STATUSES = {
  done: { tone: 'neutral', label: 'Done' },
  missed: { tone: 'expired', label: 'Missed' },
  membership_expired: { tone: 'expired', label: 'Membership expired' },
  to_mark: { tone: 'expiring', label: 'Not marked yet' },
  next: { tone: 'active', label: 'Next' },
  scheduled: { tone: 'neutral', label: 'Scheduled' },
} as const satisfies Record<CoachSessionRow['status'], { tone: StatusTone; label: string }>;

const CustomCoachSessions = ({ sessions }: CustomCoachSessionsProps) => {
  const router = useRouter();
  const [isSaving, startSaving] = useTransition();

  const handleMarkDone = (session: CoachSessionRow) =>
    startSaving(async () => {
      const failure = await completeSession(session.id);

      if (failure) {
        toast.error('Session not marked done', { description: failure.error, duration: Infinity });
        return;
      }

      toast.success('Session marked done', { description: `${session.member_name}, ${session.time_label}.` });
      router.refresh();
    });

  return (
    <ul className="divide-y border-t">
      {sessions.map((session) => (
        <li key={session.id} className="@container py-4 text-sm">
          <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 @md:grid-cols-[5rem_minmax(0,1fr)_auto_auto]">
            <span className="self-start text-muted-foreground tabular-nums @md:self-center">{session.time_label}</span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="font-medium wrap-break-word">{session.member_name}</p>
              <p className="text-muted-foreground">{session.detail}</p>
            </div>
            <CustomStatusBadge
              appearance="plain"
              {...STATUSES[session.status]}
              className={cn(
                'col-start-2 row-start-2 justify-self-start @md:col-start-3 @md:row-start-1 @md:justify-self-end',
                !session.can_mark_done && '@md:col-span-2',
              )}
            />
            {session.can_mark_done && (
              <Button
                variant="secondary"
                size="sm"
                className="col-start-3 row-span-2 row-start-1 @md:col-start-4 @md:row-span-1"
                aria-label={`Mark done, ${session.member_name}, ${session.time_label}`}
                disabled={isSaving}
                onClick={() => handleMarkDone(session)}
              >
                Mark done
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
};

export default CustomCoachSessions;
