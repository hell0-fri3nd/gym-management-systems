'use client';

import { type ReactNode, useState } from 'react';
import { Check } from 'lucide-react';

import CustomCancelSession from '@/components/custom/custom-cancel-session';
import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomInitials from '@/components/custom/custom-initials';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { formatWhen } from '@/lib/coaching-dates';
import { formatDate, formatShortDate } from '@/lib/format';
import { SESSION_RESULTS, type SettledStatus } from '@/lib/session-results';
import type { CoachClient, CoachSession } from '@/types/coaching';

export type SessionActions = {
  onSettle: (session: CoachSession, client: CoachClient, status: SettledStatus) => void;
  onCancel: (session: CoachSession, client: CoachClient) => void;
};

type CustomSessionDialogProps = SessionActions & {
  session: CoachSession;
  client: CoachClient;
  children: ReactNode;
};

const CustomSessionDialog = ({ session, client, onSettle, onCancel, children }: CustomSessionDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const firstName = client.name.split(' ')[0];
  const when = formatWhen(session.date, session.start_time);
  const isScheduled = session.status === 'scheduled';
  const sessionsLeft = `${client.sessions_left} of ${client.session_count}`;
  const membershipEnd = formatDate(client.membership_ends_on, { month: 'short', day: 'numeric', year: 'numeric' });
  const result = SESSION_RESULTS[session.status];

  const handleSettle = (status: SettledStatus) => {
    setIsOpen(false);
    onSettle(session, client, status);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:max-w-md">
        <div className="flex items-center gap-4">
          <CustomInitials name={client.name} size="lg" />
          <div className="flex min-w-0 flex-col gap-1">
            <DialogTitle className="text-lg font-semibold">{client.name}</DialogTitle>
            <DialogDescription>
              {session.session_type}, {session.minutes} min. {when}
            </DialogDescription>
          </div>
        </div>
        <CustomDetailList
          items={[
            {
              label: 'Sessions left',
              value: isScheduled ? `${sessionsLeft}, after this one ${Math.max(0, client.sessions_left - 1)}` : sessionsLeft,
            },
            { label: 'Membership', value: `${client.package_name}, active until ${membershipEnd}` },
            { label: 'Booked', value: `${formatShortDate(session.booked_on)}, by ${firstName} in the app` },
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
          <div className="flex flex-col gap-3">
            <h3 className="font-medium">After the session</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => handleSettle('done')}>
                <Check aria-hidden="true" />
                Mark done
              </Button>
              <Button variant="secondary" onClick={() => handleSettle('missed')}>
                Mark missed
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              A missed session still counts as used. {firstName} sees it in their history.
            </p>
          </div>
        )}
        <div className="flex flex-col gap-3 border-t pt-4">
          <div className="flex items-center justify-between gap-4">
            {isScheduled && (
              <CustomCancelSession
                title={`Cancel the session with ${client.name}?`}
                description={`${when}. The session goes back to ${firstName}, and we text ${firstName} about it.`}
                onConfirm={() => onCancel(session, client)}
              >
                <Button variant="secondary" size="sm" className="text-destructive">
                  Cancel session
                </Button>
              </CustomCancelSession>
            )}
            <DialogClose asChild>
              <Button variant="secondary" className="ml-auto">
                Close
              </Button>
            </DialogClose>
          </div>
          {isScheduled && (
            <p className="text-xs text-muted-foreground">Cancelling gives the session back and texts {firstName}.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CustomSessionDialog;
