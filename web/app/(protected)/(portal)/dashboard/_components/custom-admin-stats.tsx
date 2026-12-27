import { Banknote, BellRing, UserRoundPlus, UsersRound } from 'lucide-react';

import CustomStatRow from '@/components/custom/custom-stat-row';
import { formatPeso } from '@/lib/format';
import { describeChange, formatPreviousMonth } from '@/lib/report-copy';
import type { AdminDashboard } from '@/types/dashboard';

type CustomAdminStatsProps = {
  dashboard: AdminDashboard;
};

const CustomAdminStats = ({ dashboard }: CustomAdminStatsProps) => {
  const { sales_change_percent: salesChange, renewed_on_time_percent: renewedOnTime } = dashboard;
  const lastMonth = formatPreviousMonth(dashboard.starts_on);

  return (
    <CustomStatRow
      stats={[
        {
          label: 'Sales this month',
          icon: <Banknote aria-hidden="true" />,
          value: formatPeso(dashboard.sales_total),
          hint: salesChange === null ? `No sales in ${lastMonth}` : describeChange(salesChange, lastMonth, '%'),
        },
        {
          label: 'Active members',
          icon: <UsersRound aria-hidden="true" />,
          value: String(dashboard.running_members),
          hint: describeChange(dashboard.running_members_change, 'last month'),
        },
        {
          label: 'New members',
          icon: <UserRoundPlus aria-hidden="true" />,
          value: String(dashboard.new_members),
          hint: 'Registered this month',
        },
        {
          label: 'Renewed on time',
          icon: <BellRing aria-hidden="true" />,
          value: renewedOnTime === null ? 'None yet' : `${renewedOnTime}%`,
          hint: renewedOnTime === null ? 'No membership ended this month' : 'Of memberships that ended this month',
        },
      ]}
    />
  );
};

export default CustomAdminStats;
