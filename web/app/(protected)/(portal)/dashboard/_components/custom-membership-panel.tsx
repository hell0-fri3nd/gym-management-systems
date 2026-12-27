import CustomPanel from '@/components/custom/custom-panel';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { formatDate } from '@/lib/format';
import { describeMembership } from '@/lib/report-copy';
import type { MemberDashboard } from '@/types/dashboard';
import type { Visit } from '@/types/visit';

import CustomOwnVisit from './custom-own-visit';

type CustomMembershipPanelProps = {
  membership: MemberDashboard['membership'];
  today: string;
  visit: Visit | null;
};

const createTitle = (membership: NonNullable<MemberDashboard['membership']>) => {
  const endsOn = formatDate(membership.ends_on, { month: 'long', day: 'numeric', year: 'numeric' });

  return `${membership.package_name}, ${membership.state === 'expired' ? 'ended' : 'until'} ${endsOn}`;
};

const CustomMembershipPanel = ({ membership, today, visit }: CustomMembershipPanelProps) => (
  <CustomPanel className="gap-6">
    {membership ? (
      <div className="flex flex-col items-start gap-2">
        <CustomStatusBadge appearance="plain" {...describeMembership(membership, today)} />
        <p className="text-xl font-semibold tracking-tight">{createTitle(membership)}</p>
      </div>
    ) : (
      <div className="flex flex-col gap-2">
        <p className="text-xl font-semibold tracking-tight">No membership yet</p>
        <p className="text-sm text-muted-foreground">Choose a package at the front desk. Pay with cash or GCash.</p>
      </div>
    )}
    <CustomOwnVisit visit={visit} />
  </CustomPanel>
);

export default CustomMembershipPanel;
