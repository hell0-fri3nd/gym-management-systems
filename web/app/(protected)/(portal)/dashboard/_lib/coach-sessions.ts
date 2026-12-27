import { formatGymTime } from '@/lib/clock';
import type { CoachDashboard } from '@/types/dashboard';

type Schedule = CoachDashboard['schedule'];
type Session = Schedule['today'][number];

export type CoachSessionRow = {
  id: string;
  time_label: string;
  member_name: string;
  detail: string;
  status: 'done' | 'missed' | 'membership_expired' | 'to_mark' | 'next' | 'scheduled';
  can_mark_done: boolean;
};

const MINUTE_MS = 60_000;

export const UNKNOWN_MEMBER = 'Removed account';

export const countMinutes = (startsAt: string, endsAt: string): number =>
  Math.round((Date.parse(endsAt) - Date.parse(startsAt)) / MINUTE_MS);

const getStatus = (session: Session, nextId: string | undefined, hasStarted: boolean): CoachSessionRow['status'] => {
  if (session.status !== 'scheduled') return session.status;
  if (session.membership_state === 'expired') return 'membership_expired';
  if (hasStarted) return 'to_mark';

  return session.id === nextId ? 'next' : 'scheduled';
};

export const createSessionRows = ({ today, next_session: nextSession }: Schedule): CoachSessionRow[] => {
  const now = Date.now();

  return today.map((session) => {
    const hasStarted = Date.parse(session.starts_at) <= now;

    return {
      id: session.id,
      time_label: formatGymTime(session.starts_at),
      member_name: session.member_name ?? UNKNOWN_MEMBER,
      detail: `${session.type}, ${countMinutes(session.starts_at, session.ends_at)} min`,
      status: getStatus(session, nextSession?.id, hasStarted),
      can_mark_done: session.status === 'scheduled' && hasStarted,
    };
  });
};
