import { CalendarDays, Clock, ContactRound, Dumbbell } from 'lucide-react';

import CustomStatRow from '@/components/custom/custom-stat-row';
import { formatGymTime, toGymDate } from '@/lib/clock';
import { formatDate } from '@/lib/format';
import { describeChange } from '@/lib/report-copy';
import type { CoachDashboard } from '@/types/dashboard';

import { UNKNOWN_MEMBER } from '../_lib/coach-sessions';

type CustomCoachStatsProps = {
  dashboard: CoachDashboard;
};

const describeNext = ({ schedule: { next_session: next }, today }: CoachDashboard) => {
  if (!next) return { value: 'None', hint: 'Nothing booked up to the end of next week' };

  const date = toGymDate(next.starts_at);
  const day = date === today ? '' : `${formatDate(date, { weekday: 'short', month: 'short', day: 'numeric' })}, `;

  return { value: formatGymTime(next.starts_at), hint: `${day}${next.member_name ?? UNKNOWN_MEMBER}, ${next.type}` };
};

const CustomCoachStats = ({ dashboard }: CustomCoachStatsProps) => {
  const { schedule } = dashboard;
  const sessionsToGo = schedule.today.filter((session) => session.status === 'scheduled').length;

  return (
    <CustomStatRow
      className="max-md:order-4"
      stats={[
        {
          label: 'Sessions today',
          icon: <Dumbbell aria-hidden="true" />,
          value: String(schedule.sessions_today),
          hint: `${schedule.sessions_done_today} done, ${sessionsToGo} to go`,
        },
        { label: 'Next session', icon: <Clock aria-hidden="true" />, ...describeNext(dashboard) },
        {
          label: 'Active clients',
          icon: <ContactRound aria-hidden="true" />,
          value: String(dashboard.active_clients),
          hint: `${dashboard.new_clients} started this month`,
        },
        {
          label: 'Sessions this week',
          icon: <CalendarDays aria-hidden="true" />,
          value: String(schedule.sessions_this_week),
          hint: describeChange(schedule.sessions_this_week - schedule.sessions_last_week, 'last week'),
        },
      ]}
    />
  );
};

export default CustomCoachStats;
