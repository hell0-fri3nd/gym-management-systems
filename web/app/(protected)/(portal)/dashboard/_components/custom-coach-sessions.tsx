'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import CustomStatusBadge, { type StatusTone } from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { CoachSession } from '@/types/dashboard';

type CustomCoachSessionsProps = {
  sessions: CoachSession[];
};

const STATUSES = {
  done: { tone: 'neutral', label: 'Done' },
  next: { tone: 'active', label: 'Next' },
  membership_expired: { tone: 'expired', label: 'Membership expired' },
} as const satisfies Record<CoachSession['status'], { tone: StatusTone; label: string }>;

const CustomCoachSessions = ({ sessions }: CustomCoachSessionsProps) => {
  const [doneIds, setDoneIds] = useState<string[]>([]);

  const handleMarkDone = (session: CoachSession) => {
    setDoneIds((ids) => [...ids, session.id]);
    toast.success('Session marked done', {
      description: `${session.member_name}, ${session.time_label}.`,
      duration: Infinity,
      action: { label: 'Undo', onClick: () => setDoneIds((ids) => ids.filter((id) => id !== session.id)) },
    });
  };

  return (
    <ul className="divide-y border-t">
      {sessions.map((session) => {
        const status = doneIds.includes(session.id) ? 'done' : session.status;

        return (
          <li key={session.id} className="@container py-4 text-sm">
            <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 @md:grid-cols-[5rem_minmax(0,1fr)_auto_auto]">
              <span className="self-start text-muted-foreground tabular-nums @md:self-center">{session.time_label}</span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="font-medium wrap-break-word">{session.member_name}</p>
                <p className="text-muted-foreground">
                  {session.focus}, {session.minutes} min
                </p>
              </div>
              <CustomStatusBadge
                appearance="plain"
                {...STATUSES[status]}
                className={cn(
                  'col-start-2 row-start-2 justify-self-start @md:col-start-3 @md:row-start-1 @md:justify-self-end',
                  status !== 'next' && '@md:col-span-2',
                )}
              />
              {status === 'next' && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="col-start-3 row-span-2 row-start-1 @md:col-start-4 @md:row-span-1"
                  aria-label={`Mark done, ${session.member_name}`}
                  onClick={() => handleMarkDone(session)}
                >
                  Mark done
                </Button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export default CustomCoachSessions;
