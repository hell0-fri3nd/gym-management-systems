import { CalendarCheck, Dumbbell, History } from 'lucide-react';

import CustomStatRow from '@/components/custom/custom-stat-row';
import { formatGymTime, toGymDate } from '@/lib/clock';
import { formatDate, formatShortDate } from '@/lib/format';
import { describeChange, formatPreviousMonth } from '@/lib/report-copy';
import type { MemberDashboard } from '@/types/dashboard';

type CustomMemberStatsProps = {
  dashboard: MemberDashboard;
};

const describePacks = (packs: MemberDashboard['coaching_packs']) => {
  if (packs.length === 0) return { value: 'None', hint: 'No coaching package' };

  const left = packs.reduce((sum, pack) => sum + pack.sessions_left, 0);
  const total = packs.reduce((sum, pack) => sum + pack.session_count, 0);
  const coaches = [...new Set(packs.flatMap((pack) => pack.coach_name ?? []))].join(' and ');

  return { value: `${left} left`, hint: coaches ? `Of ${total}, with ${coaches}` : `Of ${total}` };
};

const describeLastVisit = (lastVisit: string | undefined) => {
  if (!lastVisit) return { value: 'None yet', hint: undefined };

  const date = toGymDate(lastVisit);

  return {
    value: formatShortDate(date),
    hint: `${formatDate(date, { weekday: 'long' })}, ${formatGymTime(lastVisit)}`,
  };
};

const CustomMemberStats = ({ dashboard }: CustomMemberStatsProps) => (
  <CustomStatRow
    className="max-md:order-4"
    stats={[
      {
        label: 'Visits this month',
        icon: <CalendarCheck aria-hidden="true" />,
        value: String(dashboard.visits_this_month),
        hint: describeChange(
          dashboard.visits_this_month - dashboard.visits_last_month,
          formatPreviousMonth(dashboard.today),
        ),
      },
      { label: 'Last visit', icon: <History aria-hidden="true" />, ...describeLastVisit(dashboard.recent_visits.at(0)) },
      { label: 'Coaching sessions', icon: <Dumbbell aria-hidden="true" />, ...describePacks(dashboard.coaching_packs) },
    ]}
  />
);

export default CustomMemberStats;
