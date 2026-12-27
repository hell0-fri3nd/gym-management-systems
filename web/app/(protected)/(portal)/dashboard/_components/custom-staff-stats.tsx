import { Banknote, BellRing, UserRoundCheck, UsersRound } from 'lucide-react';

import CustomStatRow from '@/components/custom/custom-stat-row';
import { formatPeso } from '@/lib/format';
import { describeChange, describeCount } from '@/lib/report-copy';
import type { StaffDashboard } from '@/types/dashboard';

type CustomStaffStatsProps = {
  dashboard: StaffDashboard;
  dueCount: number;
};

const CustomStaffStats = ({ dashboard, dueCount }: CustomStaffStatsProps) => {
  const { sales } = dashboard;
  const paymentCount = sales.memberships.count + sales.day_passes.count + sales.coaching.count;

  return (
    <CustomStatRow
      className="max-md:order-2"
      stats={[
        {
          label: 'Checked in today',
          icon: <UserRoundCheck aria-hidden="true" />,
          value: String(dashboard.checked_in_today),
          hint: `${dashboard.checked_in_recently} in the last 90 minutes`,
        },
        {
          label: 'Active members',
          icon: <UsersRound aria-hidden="true" />,
          value: String(dashboard.running_members),
          hint: describeChange(dashboard.running_members_change, 'last month'),
        },
        {
          label: 'Due for renewal',
          icon: <BellRing aria-hidden="true" />,
          value: String(dueCount),
          hint: `${dashboard.expiring_members} expiring, ${dashboard.expired_members} already expired`,
        },
        {
          label: 'Your payments today',
          icon: <Banknote aria-hidden="true" />,
          value: formatPeso(sales.total),
          hint: describeCount(paymentCount, 'payment you received', 'payments you received'),
        },
      ]}
    />
  );
};

export default CustomStaffStats;
