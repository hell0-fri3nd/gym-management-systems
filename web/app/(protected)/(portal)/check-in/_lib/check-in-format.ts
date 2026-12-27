import type { StatusTone } from '@/components/custom/custom-status-badge';
import { formatDate, formatPhone, formatShortDate, SAMPLE_TODAY } from '@/lib/format';
import type { DoneVisit, WaitingVisit } from '@/types/check-in';

export const SAMPLE_NOW = '2026-12-26T10:53:00Z';

const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 86_400_000;
const EXPIRING_DAYS = 7;

type StatusCopy = { tone: StatusTone; label: string };

type MembershipDetail = 'row' | 'short' | 'full' | 'repeat';

const TIME_FORMAT = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'Asia/Manila',
});

export const formatTime = (time: string): string => TIME_FORMAT.format(new Date(time)).replace(/\s/g, ' ');

export const formatStay = (from: string, to: string): string => {
  const total = Math.round((Date.parse(to) - Date.parse(from)) / MS_PER_MINUTE);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;

  return hours > 0 ? `${hours} h ${minutes} min` : `${minutes} min`;
};

export const formatPeople = (count: number): string => (count === 1 ? '1 person' : `${count} people`);

export const maskPhone = (digits: string): string => formatPhone(digits).replace(/ \d{3} /, ' *** ');

export const getMembershipTone = (endDate: string): 'active' | 'expiring' | 'expired' => {
  if (endDate < SAMPLE_TODAY) return 'expired';

  return getDaysLeft(endDate) <= EXPIRING_DAYS ? 'expiring' : 'active';
};

const getDaysLeft = (endDate: string) => Math.round((Date.parse(endDate) - Date.parse(SAMPLE_TODAY)) / MS_PER_DAY);

const formatDays = (days: number) => (days === 1 ? '1 day' : `${days} days`);

const formatMonthDay = (date: string) => formatDate(date, { month: 'long', day: 'numeric' });

const getExpiringLabel = (endDate: string, detail: MembershipDetail) => {
  const daysLeft = getDaysLeft(endDate);
  const when = daysLeft === 0 ? 'today' : `in ${formatDays(daysLeft)}`;

  if (detail === 'repeat') return `Active, expires ${when}`;
  if (detail === 'full') return `Expires ${when}, on ${formatMonthDay(endDate)}`;

  return `Expires ${when}`;
};

const getActiveLabel = (endDate: string, detail: MembershipDetail) => {
  if (detail === 'short') return `Active until ${formatShortDate(endDate)}`;

  return `Active until ${formatDate(endDate, { month: 'long', day: 'numeric', year: 'numeric' })}`;
};

const getExpiredLabel = (endDate: string, detail: MembershipDetail) => {
  if (detail === 'row') return `Expired on ${formatMonthDay(endDate)}`;

  return `Expired ${formatDays(-getDaysLeft(endDate))} ago, on ${formatMonthDay(endDate)}`;
};

const MEMBERSHIP_LABELS = {
  active: getActiveLabel,
  expiring: getExpiringLabel,
  expired: getExpiredLabel,
} as const satisfies Record<'active' | 'expiring' | 'expired', (endDate: string, detail: MembershipDetail) => string>;

export const getMembershipCopy = (endDate: string, detail: MembershipDetail): StatusCopy => {
  const tone = getMembershipTone(endDate);

  return { tone, label: MEMBERSHIP_LABELS[tone](endDate, detail) };
};

export const getWaitingCopy = (visit: WaitingVisit): StatusCopy & { detail: string } => {
  const received = `Form, ${formatTime(visit.requested_at)}`;

  if (visit.kind === 'guest_in') {
    return { detail: `Guest checking in. ${received}`, tone: 'expiring', label: 'Day pass not paid yet' };
  }

  if (visit.kind === 'guest_out') {
    return {
      detail: `Guest checking out. ${received}`,
      tone: 'active',
      label: `Day pass paid at ${formatTime(visit.day_pass_paid_at)}`,
    };
  }

  if (visit.kind === 'name_mismatch') {
    return {
      detail: `Typed with ${visit.member.name}'s number. ${received}`,
      tone: 'expired',
      label: "Name doesn't match the account",
    };
  }

  return { detail: `Member checking in. ${received}`, ...getMembershipCopy(visit.member.end_date, 'row') };
};

const getHandledCopy = (visit: DoneVisit) => {
  if (visit.handled_by) return ` by ${visit.handled_by}`;

  return visit.direction === 'in' ? ` from the ${visit.source}` : '';
};

const getDoneStatus = (visit: DoneVisit): StatusCopy => {
  if (visit.direction === 'out') {
    return { tone: 'neutral', label: `Stayed ${formatStay(visit.checked_in_at, visit.occurred_at)}` };
  }

  if (!visit.membership_end_date) return { tone: 'active', label: 'Day pass paid' };

  return getMembershipCopy(visit.membership_end_date, 'short');
};

export const getDoneCopy = (visit: DoneVisit): StatusCopy & { detail: string } => {
  const person = visit.person === 'member' ? 'Member' : 'Guest';
  const detail = `${person}. Checked ${visit.direction} ${formatTime(visit.occurred_at)}${getHandledCopy(visit)}`;

  return { detail, ...getDoneStatus(visit) };
};
