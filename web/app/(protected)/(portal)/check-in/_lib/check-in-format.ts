import type { StatusTone } from '@/components/custom/custom-status-badge';
import { formatGymTime } from '@/lib/clock';
import { formatDate, formatPhone, formatShortDate } from '@/lib/format';
import { formatMinutes, getMinutesBetween } from '@/lib/visit-length';
import type { DeskVisit } from '@/types/check-in';

const MS_PER_DAY = 86_400_000;

export type StatusCopy = { tone: StatusTone; label: string };

export type MembershipDates = {
  state: 'active' | 'expiring' | 'expired';
  ends_on: string;
};

type MembershipDetail = 'row' | 'short' | 'full' | 'repeat';

type LabelRequest = {
  endDate: string;
  detail: MembershipDetail;
  today: string;
};

const METHOD_SOURCES = { app: ' from the app', qr_form: ' from the form', staff: '' } as const satisfies Record<
  DeskVisit['method'],
  string
>;

export const formatStay = (from: string, to: string): string => formatMinutes(getMinutesBetween(from, to));

export const formatPeople = (count: number): string => (count === 1 ? '1 person' : `${count} people`);

export const maskPhone = (digits: string): string => formatPhone(digits).replace(/ \d{3} /, ' *** ');

const getDaysLeft = (endDate: string, today: string) =>
  Math.round((Date.parse(endDate) - Date.parse(today)) / MS_PER_DAY);

const formatDays = (days: number) => (days === 1 ? '1 day' : `${days} days`);

const formatMonthDay = (date: string) => formatDate(date, { month: 'long', day: 'numeric' });

const getExpiringLabel = ({ endDate, detail, today }: LabelRequest) => {
  const daysLeft = getDaysLeft(endDate, today);
  const when = daysLeft === 0 ? 'today' : `in ${formatDays(daysLeft)}`;

  if (detail === 'repeat') return `Active, expires ${when}`;
  if (detail === 'full') return `Expires ${when}, on ${formatMonthDay(endDate)}`;

  return `Expires ${when}`;
};

const getActiveLabel = ({ endDate, detail }: LabelRequest) => {
  if (detail === 'short') return `Active until ${formatShortDate(endDate)}`;

  return `Active until ${formatDate(endDate, { month: 'long', day: 'numeric', year: 'numeric' })}`;
};

const getExpiredLabel = ({ endDate, detail, today }: LabelRequest) => {
  if (detail === 'row') return `Expired on ${formatMonthDay(endDate)}`;

  return `Expired ${formatDays(-getDaysLeft(endDate, today))} ago, on ${formatMonthDay(endDate)}`;
};

const MEMBERSHIP_LABELS = {
  active: getActiveLabel,
  expiring: getExpiringLabel,
  expired: getExpiredLabel,
} as const satisfies Record<MembershipDates['state'], (request: LabelRequest) => string>;

export const getMembershipCopy = (
  membership: MembershipDates | null,
  detail: MembershipDetail,
  today: string,
): StatusCopy => {
  if (!membership) return { tone: 'expired', label: 'No membership' };

  const { state, ends_on: endDate } = membership;

  return { tone: state, label: MEMBERSHIP_LABELS[state]({ endDate, detail, today }) };
};

const getInsideStatus = ({ state, membership }: DeskVisit, today: string): StatusCopy => {
  if (state === 'waiting_to_leave') return { tone: 'expiring', label: 'Waiting to check out' };
  if (!membership || membership.state === 'expired') return { tone: 'active', label: 'Day pass paid' };

  return getMembershipCopy(membership, 'short', today);
};

export const getDoneCopy = (visit: DeskVisit, today: string): StatusCopy & { detail: string } => {
  const person = visit.person?.type === 'guest' ? 'Guest' : 'Member';
  const checkedInAt = visit.checked_in_at ?? visit.requested_at;
  const staffName = visit.handled_by?.name;

  if (visit.checked_out_at) {
    const handled = staffName ? `, handled by ${staffName}` : '';

    return {
      detail: `${person}. Checked out ${formatGymTime(visit.checked_out_at)}${handled}`,
      tone: 'neutral',
      label: `Stayed ${formatStay(checkedInAt, visit.checked_out_at)}`,
    };
  }

  const source = staffName ? ` by ${staffName}` : METHOD_SOURCES[visit.method];
  const detail = `${person}. Checked in ${formatGymTime(checkedInAt)}${source}`;

  if (visit.state === 'closed') return { detail, tone: 'neutral', label: 'No check-out' };

  return { detail, ...getInsideStatus(visit, today) };
};
