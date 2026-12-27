import { useState, useTransition } from 'react';
import { unstable_rethrow } from 'next/navigation';
import { toast } from 'sonner';

import { checkInMember, checkInWaiting, checkInWalkIn, checkInWithDayPass, checkOutVisit, undoVisit } from '@/actions/visit';
import { formatPeso } from '@/lib/format';
import type { ActionFailure, ActionResult } from '@/types/action';
import type { DayPassEntry, DayPassSale, DeskVisit, WalkInInput } from '@/types/check-in';

import { formatStay } from './check-in-format';
import {
  type CheckInResult,
  type DayPassRequest,
  type DeskMember,
  findBlockingResult,
  fromVisit,
  METHOD_WORDS,
} from './check-in-result';

const NO_ANSWER: ActionFailure = { ok: false, error: 'No answer. Check your connection, then try again.' };

const showFailure = (title: string, { error }: ActionFailure) =>
  toast.error(title, { description: error, duration: Infinity });

const showEntry = ({ visit, pass }: DayPassEntry) => {
  if (!pass) {
    toast.success(`${visit.name} checked in`, { description: 'The membership covers this visit. Nothing was charged.' });
    return;
  }

  const paid = `${formatPeso(pass.amount)} ${METHOD_WORDS[pass.method]} from ${visit.name}`;

  toast.success(pass.is_new ? 'Payment recorded' : `${visit.name} checked in`, {
    description: pass.is_new ? `${paid}.` : `${paid} was already recorded. Nothing more was charged.`,
  });
};

const send = async <Data>(action: () => Promise<ActionResult<Data>>): Promise<ActionResult<Data>> => {
  try {
    return await action();
  } catch (error) {
    unstable_rethrow(error);
    return NO_ANSWER;
  }
};

export const useCheckIn = (done: DeskVisit[]) => {
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const enter = (member: DeskMember, visitId: string | null) =>
    startTransition(async () => {
      const answer = await send(() =>
        visitId ? checkInWaiting({ visit_id: visitId, member_user_id: member.id }) : checkInMember(member.id),
      );

      if (!answer.ok) return void showFailure(`${member.name} is not checked in`, answer);
      if (answer.data.outcome === 'membership_ended') return setResult({ type: 'expired', member, visitId });

      const { visit } = answer.data;
      const { membership } = visit.person ? fromVisit(visit.person, visit) : member;

      setResult({ type: 'checked_in', member: { ...member, membership, is_membership_known: true }, visit });
    });

  const tryCheckIn = (member: DeskMember) => {
    const blocked = findBlockingResult(member, done);

    if (blocked) return setResult(blocked);

    enter(member, null);
  };

  const payDayPass = async ({ target }: DayPassRequest, sale: DayPassSale | null) => {
    const answer = await send(() => checkInWithDayPass({ target, sale }));

    if (!answer.ok) return answer;

    setResult(null);
    showEntry(answer.data);
    return null;
  };

  const enterPaid = (request: DayPassRequest) =>
    startTransition(async () => {
      const failure = await payDayPass(request, null);

      if (failure) showFailure(`${request.name} is not checked in`, failure);
    });

  const registerWalkIn = async (input: WalkInInput) => {
    const answer = await send(() => checkInWalkIn(input));

    if (!answer.ok) return answer;

    setResult({ type: 'walk_in', entry: answer.data });
    showEntry(answer.data);
    return null;
  };

  const checkOut = (visitId: string, name: string) =>
    startTransition(async () => {
      const answer = await send(() => checkOutVisit(visitId));

      if (!answer.ok) return void showFailure(`${name} is not checked out`, answer);

      const { checked_in_at: from, checked_out_at: to } = answer.data;

      setResult(null);
      toast.success(`${name} checked out`, { description: from && to ? `Stayed ${formatStay(from, to)}.` : undefined });
    });

  const undo = (visitId: string, title: string, description: string) =>
    startTransition(async () => {
      const answer = await send(() => undoVisit(visitId));

      if (!answer.ok) return void showFailure('Nothing was changed', answer);

      setResult(null);
      toast.success(title, { description });
    });

  return { result, isPending, setResult, enter, tryCheckIn, payDayPass, enterPaid, registerWalkIn, checkOut, undo };
};

export type CheckInDesk = ReturnType<typeof useCheckIn>;
