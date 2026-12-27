import CustomSection from '@/components/custom/custom-section';
import CustomStatRow from '@/components/custom/custom-stat-row';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { addDays, formatDate, formatPeso, formatShortDate, SAMPLE_TODAY } from '@/lib/format';
import type { MemberActivity, MemberPurchase, MemberStatus } from '@/types/member';

import CustomRecordTable from '../../_components/custom-record-table';
import { formatGymTime, getGymDate } from '../../_lib/format-visit';

type CustomMemberOverviewProps = {
  activity: MemberActivity;
  status: MemberStatus;
};

const COLUMNS = [
  { key: 'package', label: 'Package' },
  { key: 'dates', label: 'Dates' },
  { key: 'paid', label: 'Paid' },
  { key: 'status', label: 'Status' },
];

const formatFullDate = (date: string) => formatDate(date, { month: 'short', day: 'numeric', year: 'numeric' });

const formatPeriod = ({ starts_on: startsOn, ends_on: endsOn }: MemberPurchase) => {
  if (!endsOn) return `From ${formatFullDate(startsOn)}`;

  const isSameYear = startsOn.slice(0, 4) === endsOn.slice(0, 4);

  return `${isSameYear ? formatShortDate(startsOn) : formatFullDate(startsOn)} to ${formatFullDate(endsOn)}`;
};

const compareVisits = (current: number, previous: number) => {
  const lastMonth = formatDate(addDays(`${SAMPLE_TODAY.slice(0, 7)}-01`, -1), { month: 'long' });

  if (current === previous) return `Same as ${lastMonth}`;

  return `${Math.abs(current - previous)} ${current > previous ? 'more' : 'fewer'} than ${lastMonth}`;
};

const CustomMemberOverview = ({ activity, status }: CustomMemberOverviewProps) => {
  const { visits_this_month: visitsThisMonth, visits_last_month: visitsLastMonth, coaching, purchases } = activity;
  const lastVisit = activity.visits.at(0);
  const lastVisitDate = lastVisit && getGymDate(lastVisit.checked_in_at);

  const renderStatus = (purchase: MemberPurchase) => {
    if (purchase.sessions_left !== null) {
      return <span className="text-muted-foreground">{purchase.sessions_left} left</span>;
    }

    if (!purchase.is_current) return <span className="text-muted-foreground">Ended</span>;

    return <CustomStatusBadge tone={status} label="Current" appearance="plain" />;
  };

  return (
    <>
      <CustomStatRow
        stats={[
          {
            label: 'Visits this month',
            value: String(visitsThisMonth),
            hint: compareVisits(visitsThisMonth, visitsLastMonth),
          },
          {
            label: 'Last visit',
            value: lastVisitDate ? formatShortDate(lastVisitDate) : 'None yet',
            hint:
              lastVisit && lastVisitDate
                ? `${formatDate(lastVisitDate, { weekday: 'long' })}, ${formatGymTime(lastVisit.checked_in_at)}`
                : undefined,
          },
          {
            label: 'Coaching',
            value: coaching ? `${coaching.left} left` : 'None',
            hint: coaching ? `Of ${coaching.total}, with ${coaching.coach}` : 'No sessions bought',
          },
        ]}
      />
      <CustomSection title="Membership history">
        <CustomRecordTable
          label="Membership history"
          columns={COLUMNS}
          rows={purchases.map((purchase) => ({
            id: purchase.id,
            cells: {
              package: purchase.package_name,
              dates: formatPeriod(purchase),
              paid: <span className="tabular-nums">{formatPeso(purchase.amount)}</span>,
              status: renderStatus(purchase),
            },
          }))}
        />
      </CustomSection>
    </>
  );
};

export default CustomMemberOverview;
