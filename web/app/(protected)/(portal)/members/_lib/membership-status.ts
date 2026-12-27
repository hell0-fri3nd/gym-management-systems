import type { StatusTone } from '@/components/custom/custom-status-badge';
import type { CurrentMembership } from '@/types/member';

const DAY_MS = 86_400_000;

type MembershipStatus = {
  tone: StatusTone;
  label: string;
};

const getDaysLeft = (endsOn: string, today: string) => (Date.parse(endsOn) - Date.parse(today)) / DAY_MS;

const getLabel = (daysLeft: number) => {
  if (daysLeft < -1) return `Expired ${-daysLeft} days ago`;
  if (daysLeft === -1) return 'Expired yesterday';
  if (daysLeft === 0) return 'Expires today';
  if (daysLeft === 1) return 'Expires tomorrow';

  return `Expires in ${daysLeft} days`;
};

export const getMembershipStatus = (membership: CurrentMembership | null, today: string): MembershipStatus => {
  if (!membership) return { tone: 'neutral', label: 'No current membership' };
  if (membership.status === 'active') return { tone: 'active', label: 'Active' };

  return { tone: membership.status, label: getLabel(getDaysLeft(membership.ends_on, today)) };
};
