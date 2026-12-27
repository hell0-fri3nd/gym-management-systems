import { useState } from 'react';
import { toast } from 'sonner';

import { formatPeso } from '@/lib/format';
import { SAMPLE_USERS } from '@/lib/navigation';
import type { CheckInMember, CheckInOverview, DoneVisit, WaitingVisit, WalkInVisit } from '@/types/check-in';
import type { PaymentMethod } from '@/types/payment-method';

import { formatStay, SAMPLE_NOW } from './check-in-format';
import {
  addMemberCheckIn,
  addWalkIn,
  checkOutWalkIn,
  createCheckInState,
  getBlockedResult,
  type MemberResult,
  type MismatchVisit,
  removeWaiting,
  restoreWaiting,
  undoCheckOut,
  undoMemberCheckIn,
  type WalkInResult,
} from './check-in-state';

export type DayPassGuest = {
  name: string;
  contactNumber: string;
  person: DoneVisit['person'];
};

export const METHOD_WORDS = { cash: 'cash', gcash: 'GCash' } as const satisfies Record<PaymentMethod, string>;

export const useCheckIn = (overview: CheckInOverview) => {
  const [state, setState] = useState(() => createCheckInState(overview));
  const staffName = SAMPLE_USERS.staff.name;

  const showResult = (result: MemberResult | null) => setState((current) => ({ ...current, result }));

  const checkIn = (member: CheckInMember, waiting: WaitingVisit | null = null) => {
    const visit: DoneVisit = {
      id: `${member.id}-in-${state.checkedInCount}`,
      name: member.name,
      person: 'member',
      direction: 'in',
      occurred_at: SAMPLE_NOW,
      source: 'staff',
      handled_by: staffName,
      checked_in_at: SAMPLE_NOW,
      membership_end_date: member.end_date,
    };

    setState((current) => addMemberCheckIn(current, member, visit, waiting));
  };

  const tryCheckIn = (member: CheckInMember) => {
    const blocked = getBlockedResult(member);

    if (blocked) {
      showResult(blocked);
      return;
    }

    checkIn(member);
  };

  const undoCheckIn = (result: Extract<MemberResult, { type: 'checked_in' }>) => {
    setState((current) => undoMemberCheckIn(current, result));
    toast.success('Check-in undone', { description: `${result.member.name} is not checked in.` });
  };

  const refuseMismatch = (waiting: MismatchVisit) => {
    setState((current) => ({ ...removeWaiting(current, waiting.id), result: null }));
    toast.success(`${waiting.name} not checked in`, {
      description: 'Removed from the waiting list.',
      duration: Infinity,
      action: { label: 'Undo', onClick: () => setState((current) => restoreWaiting(current, waiting)) },
    });
  };

  const recordDayPass = (guest: DayPassGuest, method: PaymentMethod, hasPanel: boolean) => {
    const id = `${guest.contactNumber}-in-${state.checkedInCount}`;
    const walkIn: WalkInVisit = {
      id,
      name: guest.name,
      contact_number: guest.contactNumber,
      checked_in_at: SAMPLE_NOW,
      checked_out_at: null,
    };
    const visit: DoneVisit = {
      id,
      name: guest.name,
      person: guest.person,
      direction: 'in',
      occurred_at: SAMPLE_NOW,
      source: 'staff',
      handled_by: staffName,
      checked_in_at: SAMPLE_NOW,
      membership_end_date: null,
    };
    const result: WalkInResult | null = hasPanel
      ? { type: 'walk_in', name: guest.name, checkedInAt: SAMPLE_NOW, method, receivedBy: staffName }
      : null;

    setState((current) => addWalkIn(current, walkIn, visit, result));
    toast.success('Payment recorded', {
      description: `${formatPeso(overview.day_pass_price)} ${METHOD_WORDS[method]} from ${guest.name}.`,
    });
  };

  const checkOut = (walkInId: string) => {
    const walkIn = state.walkIns.find(({ id, checked_out_at }) => id === walkInId && !checked_out_at);

    if (!walkIn) return;

    const waiting = state.waiting.find((item) => item.kind === 'guest_out' && item.walk_in_id === walkInId);
    const visit: DoneVisit = {
      id: `${walkInId}-out`,
      name: walkIn.name,
      person: 'guest',
      direction: 'out',
      occurred_at: SAMPLE_NOW,
      source: 'staff',
      handled_by: staffName,
      checked_in_at: walkIn.checked_in_at,
      membership_end_date: null,
    };

    setState((current) => checkOutWalkIn(current, walkInId, visit, waiting));
    toast.success(`${walkIn.name} checked out`, {
      description: `Stayed ${formatStay(walkIn.checked_in_at, SAMPLE_NOW)}.`,
      duration: Infinity,
      action: {
        label: 'Undo',
        onClick: () => setState((current) => undoCheckOut(current, walkInId, visit, waiting)),
      },
    });
  };

  return { state, showResult, checkIn, tryCheckIn, undoCheckIn, refuseMismatch, recordDayPass, checkOut };
};
