'use client';

import { useState, useTransition } from 'react';
import { unstable_rethrow } from 'next/navigation';
import { LogIn, LogOut, X } from 'lucide-react';

import { cancelCheckInRequest, checkOutOwnVisit, requestCheckIn } from '@/actions/own-visit';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { formatGymTime } from '@/lib/clock';
import type { Visit } from '@/types/visit';

import CustomVisitConfirm from './custom-visit-confirm';
import CustomVisitLiveRefresh from './custom-visit-live-refresh';

type CustomOwnVisitProps = {
  visit: Visit | null;
};

const getCopy = (visit: Visit | null) => {
  if (!visit) return { title: 'At the gym?', hint: 'Tap Check in. Staff at the front desk approve it.' };

  if (visit.state === 'waiting') {
    return {
      title: 'Waiting for approval',
      hint: `Sent at ${formatGymTime(visit.requested_at)}. This changes by itself when staff approve it.`,
    };
  }

  return {
    title: 'You’re checked in',
    hint: `Since ${formatGymTime(visit.checked_in_at ?? visit.requested_at)}. Check out when you leave.`,
  };
};

const CustomOwnVisit = ({ visit }: CustomOwnVisitProps) => {
  const [error, setError] = useState<string>();
  const [isSending, startSending] = useTransition();
  const { title, hint } = getCopy(visit);

  const handleCheckIn = () => {
    setError(undefined);
    startSending(async () => {
      try {
        setError((await requestCheckIn())?.error);
      } catch (cause) {
        unstable_rethrow(cause);
        setError('No answer. Check your connection, then try again.');
      }
    });
  };

  return (
    <div className="flex flex-col gap-4 border-t border-foreground/10 pt-6">
      {visit && <CustomVisitLiveRefresh />}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="status" className="flex min-w-0 flex-col gap-1 text-sm">
          <p className="font-medium">{title}</p>
          <p className="text-muted-foreground">{hint}</p>
        </div>
        {!visit && (
          <Button disabled={isSending} onClick={handleCheckIn}>
            <LogIn aria-hidden="true" />
            {isSending ? 'Sending…' : 'Check in'}
          </Button>
        )}
        {visit?.state === 'waiting' && (
          <CustomVisitConfirm
            icon={<X aria-hidden="true" />}
            label="Cancel request"
            variant="outline"
            title="Cancel your check-in request?"
            description="Staff will no longer see it. You can tap Check in again anytime."
            keepLabel="Keep waiting"
            pendingLabel="Cancelling…"
            done={{ title: 'Request cancelled', description: 'You are not checked in.' }}
            onConfirm={cancelCheckInRequest}
          />
        )}
        {visit && visit.state !== 'waiting' && (
          <CustomVisitConfirm
            icon={<LogOut aria-hidden="true" />}
            label="Check out"
            title="Are you sure you want to check out?"
            description="This ends your visit. To come back in, staff need to approve you again."
            keepLabel="Stay checked in"
            pendingLabel="Checking out…"
            done={{ title: 'You’re checked out', description: 'See you next time.' }}
            onConfirm={checkOutOwnVisit}
          />
        )}
      </div>
      {error && !visit && <CustomFormMessage message={error} />}
    </div>
  );
};

export default CustomOwnVisit;
