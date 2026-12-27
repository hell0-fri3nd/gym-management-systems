import { addDays, formatDate, formatShortDate } from '@/lib/format';
import type { MembershipState } from '@/types/dashboard';

type MembershipEnd = {
  state: MembershipState;
  ends_on: string;
};

type MembershipLabel = {
  tone: MembershipState;
  label: string;
};

const DAY_MS = 86_400_000;

export const describeChange = (change: number, comparedTo: string, unit = ''): string => {
  if (change === 0) return `The same as ${comparedTo}`;

  return `${Math.abs(change)}${unit} ${change < 0 ? 'less' : 'more'} than ${comparedTo}`;
};

export const describeCount = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

export const formatDayLabel = (date: string): string =>
  formatDate(date, { weekday: 'long', month: 'short', day: 'numeric' });

export const formatMonthLabel = (date: string): string => formatDate(date, { month: 'long', year: 'numeric' });

export const formatPreviousMonth = (date: string): string =>
  formatDate(addDays(`${date.slice(0, 7)}-01`, -1), { month: 'long' });

export const formatDaysOfMonth = (startsOn: string, endsOn: string): string => {
  const first = formatDate(startsOn, { month: 'long', day: 'numeric' });

  return startsOn === endsOn ? first : `${first} to ${formatDate(endsOn, { day: 'numeric' })}`;
};

export const formatHour = (hour: number): string => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

export const countDays = (from: string, to: string): number => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

export const describePastDay = (date: string, today: string): string => {
  const days = countDays(date, today);

  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (date.slice(0, 4) === today.slice(0, 4)) return formatShortDate(date);

  return formatDate(date, { month: 'short', day: 'numeric', year: 'numeric' });
};

const describeEnding = (daysLeft: number) => {
  if (daysLeft === 0) return 'Expires today';
  if (daysLeft === 1) return 'Expires tomorrow';
  if (daysLeft === -1) return 'Expired yesterday';

  return daysLeft > 0 ? `Expires in ${daysLeft} days` : `Expired ${-daysLeft} days ago`;
};

export const describeMembership = ({ state, ends_on: endsOn }: MembershipEnd, today: string): MembershipLabel => {
  if (state !== 'active') return { tone: state, label: describeEnding(countDays(today, endsOn)) };

  return { tone: state, label: `Active until ${formatDate(endsOn, { month: 'short', day: 'numeric', year: 'numeric' })}` };
};

export const pickAxisLabels = (labels: string[], count = 4): string[] => {
  const last = labels.length - 1;
  const picked = Array.from({ length: count }, (_, index) => labels[Math.round((index * last) / (count - 1))]);

  return [...new Set(last < 0 ? [] : picked)];
};
