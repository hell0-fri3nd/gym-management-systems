import { formatGymTime } from '@/lib/clock';
import type { DeskVisit, VisitPerson } from '@/types/check-in';

import { getMembershipCopy, type StatusCopy } from './check-in-format';

export type WaitingKind = 'leaving' | 'mismatch' | 'guest' | 'covered_member' | 'expired_member';

export const getWaitingKind = ({ state, person, membership }: DeskVisit): WaitingKind => {
  if (state === 'waiting_to_leave') return 'leaving';
  if (!person) return 'mismatch';
  if (person.type === 'guest') return 'guest';

  return membership && membership.state !== 'expired' ? 'covered_member' : 'expired_member';
};

const SOURCES = { app: 'App', qr_form: 'Form', staff: 'Front desk' } as const satisfies Record<DeskVisit['method'], string>;

const isSameName = (first: string, second: string) =>
  first.trim().toLowerCase() === second.trim().toLowerCase();

const getForeignNumberOwner = ({ email_owner, number_owner }: DeskVisit) =>
  number_owner && number_owner.id !== email_owner?.id ? number_owner : null;

export const describeMismatch = (visit: DeskVisit): string => {
  const emailOwner = visit.email_owner && !isSameName(visit.name, visit.email_owner.name) ? visit.email_owner : null;
  const numberOwner = getForeignNumberOwner(visit);
  const details = [
    emailOwner && `${emailOwner.name}'s email`,
    numberOwner && `${numberOwner.name}'s number`,
  ].filter((detail) => detail !== null);

  return details.length > 0 ? `Typed with ${details.join(' and ')}` : 'Typed with details saved for someone else';
};

export const getPossiblePeople = ({ email_owner, number_owner }: DeskVisit): VisitPerson[] => {
  const members = [email_owner, number_owner].flatMap((owner) => (owner?.type === 'member' ? [owner] : []));
  const guests = email_owner?.type === 'guest' ? [email_owner] : [];

  return [...new Map([...members, ...guests].map((person) => [person.id, person])).values()];
};

export const getWaitingCopy = (visit: DeskVisit, isPaid: boolean, today: string): StatusCopy & { detail: string } => {
  const kind = getWaitingKind(visit);
  const source = SOURCES[visit.method];

  if (kind === 'leaving') {
    return {
      detail: `Guest checking out. Form, ${formatGymTime(visit.leave_requested_at ?? visit.requested_at)}`,
      tone: 'active',
      label: visit.payment_id ? 'Day pass paid' : 'Ready to check out',
    };
  }

  const received = `${source}, ${formatGymTime(visit.requested_at)}`;

  if (kind === 'mismatch') {
    return {
      detail: `${describeMismatch(visit)}. ${received}`,
      tone: 'expired',
      label: "Name doesn't match the account",
    };
  }

  const detail = `${kind === 'guest' ? 'Guest' : 'Member'} checking in. ${received}`;

  if (kind !== 'covered_member' && isPaid) return { detail, tone: 'active', label: 'Day pass paid, not checked in yet' };
  if (kind === 'guest') return { detail, tone: 'expiring', label: 'Day pass not paid yet' };

  return { detail, ...getMembershipCopy(visit.membership, 'row', today) };
};
