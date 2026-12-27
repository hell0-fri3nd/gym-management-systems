import type { PaymentMethod } from '@/types/payment-method';
import type { CheckInMember, DayPassEntry, DayPassTarget, DeskVisit, VisitPerson } from '@/types/check-in';

import type { MembershipDates } from './check-in-format';

const REPEAT_WINDOW_MS = 2 * 60 * 60 * 1000;

export const METHOD_WORDS = { cash: 'cash', gcash: 'GCash' } as const satisfies Record<PaymentMethod, string>;

export type DeskMember = {
  id: string;
  name: string;
  detail: string;
  membership: MembershipDates | null;
  is_membership_known: boolean;
};

export type DayPassRequest = {
  name: string;
  target: DayPassTarget;
};

export type CheckInResult =
  | { type: 'checked_in'; member: DeskMember; visit: DeskVisit }
  | { type: 'repeat'; member: DeskMember; checkedInAt: string }
  | { type: 'inside'; member: DeskMember; visit: DeskVisit }
  | { type: 'expired'; member: DeskMember; visitId: string | null }
  | { type: 'mismatch'; visit: DeskVisit }
  | { type: 'walk_in'; entry: DayPassEntry };

export const fromMember = ({ id, name, account_number, membership }: CheckInMember): DeskMember => ({
  id,
  name,
  detail: membership ? `${account_number}, ${membership.package_name}` : account_number,
  membership: membership && { state: membership.status, ends_on: membership.ends_on },
  is_membership_known: true,
});

export const fromPerson = ({ id, name }: VisitPerson): DeskMember => ({
  id,
  name,
  detail: 'Member',
  membership: null,
  is_membership_known: false,
});

export const fromVisit = (person: VisitPerson, { membership }: DeskVisit): DeskMember => ({
  ...fromPerson(person),
  membership,
  is_membership_known: true,
});

export const createMemberDayPass = ({ id, name }: DeskMember, visitId: string | null): DayPassRequest => ({
  name,
  target: { visit_id: visitId, member_user_id: id, guest_id: null },
});

export const createGuestDayPass = ({ id, name }: VisitPerson, visitId: string): DayPassRequest => ({
  name,
  target: { visit_id: visitId, member_user_id: null, guest_id: id },
});

const isInside = ({ state }: DeskVisit) => state === 'checked_in' || state === 'waiting_to_leave';

export const findBlockingResult = (member: DeskMember, done: DeskVisit[]): CheckInResult | null => {
  const visits = done.filter(({ person }) => person?.id === member.id);
  const openVisit = visits.find(isInside);
  const lastCheckIn = visits.at(0)?.checked_in_at;

  if (openVisit) return { type: 'inside', member, visit: openVisit };
  if (!member.membership || member.membership.state === 'expired') return { type: 'expired', member, visitId: null };
  if (!lastCheckIn || Date.now() - Date.parse(lastCheckIn) >= REPEAT_WINDOW_MS) return null;

  return { type: 'repeat', member, checkedInAt: lastCheckIn };
};
