import type { ReactNode } from 'react';
import { CalendarDays } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import CustomSessionResult from '@/components/custom/custom-session-result';
import { formatWhen } from '@/lib/coaching-dates';
import { isUpcoming, toTimeSlot } from '@/lib/coaching-slots';
import type { CoachingSession } from '@/types/coaching';

type CustomClientSessionsProps = {
  sessions: CoachingSession[];
  now: string;
  pager: ReactNode;
};

const CustomClientSessions = ({ sessions, now, pager }: CustomClientSessionsProps) => (
  <CustomSection title="Sessions with you">
    {sessions.length === 0 ? (
      <CustomEmptyState icon={CalendarDays} title="No sessions with you here" />
    ) : (
      <ul className="divide-y border-y text-sm">
        {sessions.map((session) => {
          const { date, start_time: startTime, minutes } = toTimeSlot(session);

          return (
            <li key={session.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4">
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="font-medium">{formatWhen(date, startTime)}</p>
                <p className="text-muted-foreground wrap-break-word">
                  {session.type}, {minutes} min
                </p>
              </div>
              <CustomSessionResult session={session} isUpcoming={isUpcoming(session, now)} />
            </li>
          );
        })}
      </ul>
    )}
    {pager}
  </CustomSection>
);

export default CustomClientSessions;
