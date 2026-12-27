import type { StatusTone } from '@/components/custom/custom-status-badge';
import type { CoachClient } from '@/types/coaching';

type MembershipStatus = NonNullable<CoachClient['membership_status']>;

export const MEMBERSHIP_STATUSES = {
  active: { label: 'Active', tone: 'active' },
  expiring: { label: 'Expiring soon', tone: 'expiring' },
  expired: { label: 'Expired', tone: 'expired' },
} as const satisfies Record<MembershipStatus, { label: string; tone: StatusTone }>;
