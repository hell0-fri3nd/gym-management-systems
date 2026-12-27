'use client';

import { useState, useTransition } from 'react';
import { Check } from 'lucide-react';
import { toast } from 'sonner';

import { cancelSession, completeSession, missSession } from '@/actions/coaching';
import CustomCancelSession from '@/components/custom/custom-cancel-session';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { formatWhen } from '@/lib/coaching-dates';
import type { SettledStatus } from '@/lib/session-results';

import type { ScheduleSession } from '../_lib/week';

type CustomSessionActionsProps = {
  session: ScheduleSession;
  isStarted: boolean;
  onDone: () => void;
};

const SETTLE_ACTIONS = { done: completeSession, missed: missSession } as const;

const CustomSessionActions = ({ session, isStarted, onDone }: CustomSessionActionsProps) => {
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();
  const name = session.member_name;
  const firstName = name.split(' ')[0];
  const when = formatWhen(session.date, session.start_time);

  const handleSettle = (status: SettledStatus) =>
    startSaving(async () => {
      const failure = await SETTLE_ACTIONS[status](session.id);

      setError(failure?.error ?? null);

      if (failure) return;

      onDone();
      toast.success(`Session marked ${status}`, { description: `${name}, ${when}.` });
    });

  const handleCancel = async () => {
    const failure = await cancelSession(session.id);

    setError(failure?.error ?? null);

    if (failure) return;

    onDone();
    toast.success('Session cancelled', { description: `${name}, ${when}. The session was given back.` });
  };

  return (
    <>
      <div className="flex flex-col gap-3">
        <h3 className="font-medium">After the session</h3>
        <div className="grid grid-cols-2 gap-2">
          <Button disabled={!isStarted || isSaving} onClick={() => handleSettle('done')}>
            <Check aria-hidden="true" />
            Mark done
          </Button>
          <Button variant="secondary" disabled={!isStarted || isSaving} onClick={() => handleSettle('missed')}>
            Mark missed
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          {isStarted
            ? `A missed session still counts as used. ${firstName} sees it in their history.`
            : 'You can mark it once it starts.'}
        </p>
      </div>
      {error && <CustomFormMessage message={error} />}
      <div className="flex flex-col items-start gap-3 border-t pt-4">
        <CustomCancelSession
          title={`Cancel the session with ${name}?`}
          description={`${when}. The session goes back to ${firstName}, and we notify ${firstName}.`}
          onConfirm={handleCancel}
        >
          <Button variant="secondary" size="sm" disabled={isSaving} className="text-destructive">
            Cancel session
          </Button>
        </CustomCancelSession>
        <p className="text-xs text-muted-foreground">Cancelling gives the session back and notifies {firstName}.</p>
      </div>
    </>
  );
};

export default CustomSessionActions;
