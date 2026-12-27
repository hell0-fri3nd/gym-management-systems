import type { CheckInMember, CheckInOverview, DoneVisit, WaitingVisit, WalkInVisit } from '@/types/check-in';
import type { PaymentMethod } from '@/types/payment-method';

import { getMembershipTone, SAMPLE_NOW } from './check-in-format';

const REPEAT_WINDOW_MS = 2 * 60 * 60 * 1000;

export type MismatchVisit = Extract<WaitingVisit, { kind: 'name_mismatch' }>;

export type MemberResult =
  | { type: 'checked_in'; member: CheckInMember; visit: DoneVisit; waiting: WaitingVisit | null }
  | { type: 'repeat'; member: CheckInMember; checkedInAt: string }
  | { type: 'expired'; member: CheckInMember }
  | { type: 'mismatch'; member: CheckInMember; waiting: MismatchVisit };

export type WalkInResult = {
  type: 'walk_in';
  name: string;
  checkedInAt: string;
  method: PaymentMethod;
  receivedBy: string;
};

export type CheckInState = {
  checkedInCount: number;
  members: CheckInMember[];
  waiting: WaitingVisit[];
  done: DoneVisit[];
  walkIns: WalkInVisit[];
  result: MemberResult | WalkInResult | null;
};

export const createCheckInState = (overview: CheckInOverview): CheckInState => ({
  checkedInCount: overview.checked_in_count,
  members: overview.members,
  waiting: overview.waiting,
  done: overview.done,
  walkIns: overview.walk_ins,
  result: null,
});

export const getBlockedResult = (member: CheckInMember): MemberResult | null => {
  if (getMembershipTone(member.end_date) === 'expired') return { type: 'expired', member };

  const checkedInAt = member.last_check_in_at;

  if (!checkedInAt || Date.parse(SAMPLE_NOW) - Date.parse(checkedInAt) >= REPEAT_WINDOW_MS) return null;

  return { type: 'repeat', member, checkedInAt };
};

const setLastCheckIn = (members: CheckInMember[], id: string, lastCheckInAt: string | null) =>
  members.map((member) => (member.id === id ? { ...member, last_check_in_at: lastCheckInAt } : member));

const setCheckedOut = (walkIns: WalkInVisit[], id: string, checkedOutAt: string | null) =>
  walkIns.map((walkIn) => (walkIn.id === id ? { ...walkIn, checked_out_at: checkedOutAt } : walkIn));

export const removeWaiting = (state: CheckInState, id: string | undefined): CheckInState => ({
  ...state,
  waiting: state.waiting.filter((visit) => visit.id !== id),
});

export const restoreWaiting = (state: CheckInState, visit: WaitingVisit | null | undefined): CheckInState => {
  if (!visit || state.waiting.some(({ id }) => id === visit.id)) return state;

  return {
    ...state,
    waiting: [...state.waiting, visit].sort((a, b) => b.requested_at.localeCompare(a.requested_at)),
  };
};

export const addMemberCheckIn = (
  state: CheckInState,
  member: CheckInMember,
  visit: DoneVisit,
  waiting: WaitingVisit | null,
): CheckInState => ({
  ...removeWaiting(state, waiting?.id),
  checkedInCount: state.checkedInCount + 1,
  members: setLastCheckIn(state.members, member.id, visit.occurred_at),
  done: [visit, ...state.done],
  result: { type: 'checked_in', member, visit, waiting },
});

export const undoMemberCheckIn = (
  state: CheckInState,
  { member, visit, waiting }: Extract<MemberResult, { type: 'checked_in' }>,
): CheckInState => ({
  ...restoreWaiting(state, waiting),
  checkedInCount: state.checkedInCount - 1,
  members: setLastCheckIn(state.members, member.id, member.last_check_in_at),
  done: state.done.filter(({ id }) => id !== visit.id),
  result: null,
});

export const addWalkIn = (
  state: CheckInState,
  walkIn: WalkInVisit,
  visit: DoneVisit,
  result: WalkInResult | null,
): CheckInState => ({
  ...state,
  checkedInCount: state.checkedInCount + 1,
  waiting: state.waiting.filter(({ contact_number }) => contact_number !== walkIn.contact_number),
  walkIns: [walkIn, ...state.walkIns],
  done: [visit, ...state.done],
  result,
});

export const checkOutWalkIn = (
  state: CheckInState,
  walkInId: string,
  visit: DoneVisit,
  waiting: WaitingVisit | undefined,
): CheckInState => ({
  ...removeWaiting(state, waiting?.id),
  walkIns: setCheckedOut(state.walkIns, walkInId, visit.occurred_at),
  done: [visit, ...state.done],
});

export const undoCheckOut = (
  state: CheckInState,
  walkInId: string,
  visit: DoneVisit,
  waiting: WaitingVisit | undefined,
): CheckInState => ({
  ...restoreWaiting(state, waiting),
  walkIns: setCheckedOut(state.walkIns, walkInId, null),
  done: state.done.filter(({ id }) => id !== visit.id),
});
