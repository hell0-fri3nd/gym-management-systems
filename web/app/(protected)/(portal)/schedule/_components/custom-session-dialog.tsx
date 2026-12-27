'use client';

import { type ReactNode, useState } from 'react';
import { useRouter } from 'next/navigation';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomInitials from '@/components/custom/custom-initials';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { MEMBERSHIP_STATUSES } from '@/lib/coaching-clients';
import { formatWhen } from '@/lib/coaching-dates';
import { hasStarted } from '@/lib/coaching-slots';
import { formatShortDate } from '@/lib/format';
import { SESSION_RESULTS } from '@/lib/session-results';

import type { ScheduleSession } from '../_lib/week';
import CustomSessionActions from './custom-session-actions';

type CustomSessionDialogProps = {
  session: ScheduleSession;
  now: string;
  children: ReactNode;
};

const CustomSessionDialog = ({ session, now, children }: CustomSessionDialogProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { member_name: name, membership_status: membership, sessions_left: sessionsLeft } = session;
  const isScheduled = session.status === 'scheduled';
  const isStarted = hasStarted(session, now);
  const result = SESSION_RESULTS[session.status];

  const handleOpenChange = (nextIsOpen: boolean) => {
    setIsOpen(nextIsOpen);

    if (nextIsOpen && isScheduled && !isStarted) router.refresh();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:max-w-md">
        <div className="flex items-center gap-4">
          <CustomInitials name={name} size="lg" />
          <div className="flex min-w-0 flex-col gap-1">
            <DialogTitle className="text-lg font-semibold">{name}</DialogTitle>
            <DialogDescription>
              {session.type}, {session.minutes} min. {formatWhen(session.date, session.start_time)}
            </DialogDescription>
          </div>
        </div>
        <CustomDetailList
          items={[
            ...(sessionsLeft === null
              ? []
              : [{ label: 'Sessions left', value: isScheduled ? `${sessionsLeft} after this one` : sessionsLeft }]),
            { label: 'Membership', value: membership ? MEMBERSHIP_STATUSES[membership].label : 'None' },
            { label: 'Booked', value: formatShortDate(session.booked_on) },
            ...(isScheduled
              ? []
              : [
                  {
                    label: 'Result',
                    value: <CustomStatusBadge appearance="plain" tone={result.tone} label={result.label} />,
                  },
                ]),
          ]}
        />
        {isScheduled && (
          <CustomSessionActions session={session} isStarted={isStarted} onDone={() => setIsOpen(false)} />
        )}
        <DialogClose asChild>
          <Button variant="secondary" className="ml-auto">
            Close
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
};

export default CustomSessionDialog;
