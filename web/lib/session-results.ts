import type { StatusTone } from '@/components/custom/custom-status-badge';
import type { SessionStatus } from '@/types/coaching';

export type SettledStatus = Extract<SessionStatus, 'done' | 'missed'>;

export const SESSION_RESULTS = {
  scheduled: { label: 'Booked', tone: 'neutral' },
  done: { label: 'Done', tone: 'active' },
  missed: { label: 'Missed', tone: 'expired' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
} as const satisfies Record<SessionStatus, { label: string; tone: StatusTone }>;
