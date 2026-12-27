import { CreditCard } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { formatPeso, formatShortDate } from '@/lib/format';
import type { MemberOverview } from '@/types/member';

import CustomRecordTable from '../../_components/custom-record-table';
import { formatDateWithYear } from '../../_lib/format-date';

type HistoryItem = MemberOverview['memberships'][number];

type CustomMembershipHistoryProps = {
  memberships: HistoryItem[];
  today: string;
};

const COLUMNS = [
  { key: 'package', label: 'Package' },
  { key: 'dates', label: 'Dates' },
  { key: 'paid', label: 'Paid' },
  { key: 'status', label: 'Status' },
];

const formatPeriod = ({ starts_on: startsOn, ends_on: endsOn }: HistoryItem) => {
  const isSameYear = startsOn.slice(0, 4) === endsOn.slice(0, 4);

  return `${isSameYear ? formatShortDate(startsOn) : formatDateWithYear(startsOn)} to ${formatDateWithYear(endsOn)}`;
};

const CustomMembershipHistory = ({ memberships, today }: CustomMembershipHistoryProps) => {
  const renderStatus = ({ status, starts_on: startsOn }: HistoryItem) => {
    if (!status) return <span className="text-muted-foreground">Cancelled</span>;
    if (startsOn > today) return <span className="text-muted-foreground">Starts later</span>;
    if (status === 'expired') return <span className="text-muted-foreground">Ended</span>;

    return <CustomStatusBadge tone={status} label="Current" appearance="plain" />;
  };

  return (
    <CustomSection title="Membership history">
      {memberships.length > 0 ? (
        <CustomRecordTable
          label="Membership history"
          columns={COLUMNS}
          rows={memberships.map((membership) => ({
            id: membership.id,
            cells: {
              package: membership.package_name,
              dates: formatPeriod(membership),
              paid: (
                <span className="tabular-nums">{membership.amount === null ? '—' : formatPeso(membership.amount)}</span>
              ),
              status: renderStatus(membership),
            },
          }))}
        />
      ) : (
        <CustomEmptyState icon={CreditCard} title="No memberships yet" hint="Renew to add the first one." />
      )}
    </CustomSection>
  );
};

export default CustomMembershipHistory;
