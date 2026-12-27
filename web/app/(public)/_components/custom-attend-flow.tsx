'use client';

import { useState, useTransition } from 'react';

import { checkOutAttendVisit, forgetAttendVisit } from '@/actions/attend';
import type { AttendVisit } from '@/types/visit';

import CustomAttendEnded from './custom-attend-ended';
import CustomAttendForm from './custom-attend-form';
import CustomAttendLiveRefresh from './custom-attend-live-refresh';
import CustomAttendResult from './custom-attend-result';
import CustomAttendScan from './custom-attend-scan';

type CustomAttendFlowProps = {
  visit: AttendVisit | null;
  today: string;
  qrCode?: string;
  hasRefusedQr: boolean;
};

const NO_ANSWER = 'No answer. Check your connection, then try again.';

const CustomAttendFlow = ({ visit, today, qrCode, hasRefusedQr }: CustomAttendFlowProps) => {
  const [seenVisit, setSeenVisit] = useState(visit);
  const [lastVisit, setLastVisit] = useState(visit);
  const [isReturning, setIsReturning] = useState(visit?.state === 'checked_in');
  const [hasReset, setHasReset] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (visit !== seenVisit) {
    setSeenVisit(visit);
    if (visit) setLastVisit(visit);
  }

  const run = (action: () => Promise<void>) =>
    startTransition(async () => {
      setError(null);

      try {
        await action();
      } catch {
        setError(NO_ANSWER);
      }
    });

  const handleCheckOut = () =>
    run(async () => {
      const answer = await checkOutAttendVisit();

      if (!answer.ok) return setError(answer.error);
      if (answer.data) setLastVisit(answer.data);
    });

  const handleReset = () =>
    run(async () => {
      await forgetAttendVisit();
      setLastVisit(null);
      setIsReturning(false);
      setHasReset(true);
    });

  const shownVisit = visit ?? lastVisit;
  const isWaiting = visit?.state === 'waiting' || visit?.state === 'waiting_to_leave';

  if (!shownVisit) {
    return qrCode ? (
      <CustomAttendForm date={today} qrCode={qrCode} shouldFocus={hasReset} />
    ) : (
      <CustomAttendScan hasRefusedQr={hasRefusedQr} />
    );
  }

  if (!visit && !isPending && shownVisit.state !== 'checked_out') {
    return <CustomAttendEnded visit={shownVisit} onReset={handleReset} />;
  }

  return (
    <>
      {isWaiting && <CustomAttendLiveRefresh />}
      <CustomAttendResult
        key={shownVisit.state}
        visit={shownVisit}
        today={today}
        isReturning={isReturning}
        isPending={isPending}
        error={error}
        onCheckOut={handleCheckOut}
        onReset={handleReset}
      />
    </>
  );
};

export default CustomAttendFlow;
