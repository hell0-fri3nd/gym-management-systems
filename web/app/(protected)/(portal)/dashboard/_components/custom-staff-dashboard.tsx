import Link from 'next/link';
import { Banknote, BellRing, UserRoundCheck, UserRoundPlus, UsersRound } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomPeakHours from '@/components/custom/custom-peak-hours';
import CustomRenewalRow from '@/components/custom/custom-renewal-row';
import CustomSection from '@/components/custom/custom-section';
import CustomStatRow from '@/components/custom/custom-stat-row';
import { Button } from '@/components/ui/button';
import { formatLongDate, formatPeso, formatPhone, SAMPLE_TODAY } from '@/lib/format';
import { describeChange } from '@/lib/report-copy';
import type { StaffDashboard } from '@/types/dashboard';

import CustomDashboardColumns from './custom-dashboard-columns';
import CustomSectionLink from './custom-section-link';

type CustomStaffDashboardProps = {
  dashboard: StaffDashboard;
};

const CustomStaffDashboard = ({ dashboard }: CustomStaffDashboardProps) => {
  const dueCount = dashboard.expiring_members + dashboard.expired_members;

  return (
    <>
      <CustomPageHeader
        title="Today"
        description={`${formatLongDate(SAMPLE_TODAY)}. Sample data.`}
        actions={
          <>
            <Button asChild variant="ghost">
              <Link href="/members/new">
                <UserRoundPlus aria-hidden="true" />
                Register member
              </Link>
            </Button>
            <Button asChild className="max-md:order-first">
              <Link href="/check-in">
                <UserRoundCheck aria-hidden="true" />
                Check in member
              </Link>
            </Button>
          </>
        }
      />
      <CustomStatRow
        className="max-md:order-2"
        stats={[
          { label: 'Checked in today', icon: <UserRoundCheck aria-hidden="true" />, value: String(dashboard.checked_in_today), hint: `${dashboard.checked_in_recently} in the last 90 minutes` },
          { label: 'Active members', icon: <UsersRound aria-hidden="true" />, value: String(dashboard.active_members), hint: describeChange(dashboard.active_members_change, 'last month') },
          { label: 'Due for renewal', icon: <BellRing aria-hidden="true" />, value: String(dueCount), hint: `${dashboard.expiring_members} expiring, ${dashboard.expired_members} already expired` },
          { label: 'Payments today', icon: <Banknote aria-hidden="true" />, value: formatPeso(dashboard.payments_total), hint: `${dashboard.memberships_sold} memberships, ${dashboard.walk_ins_sold} walk-ins` },
        ]}
      />
      <CustomDashboardColumns
        main={
          <CustomSection
            title="Due for renewal"
            action={<CustomSectionLink href="/members?status=expiring">View all {dueCount}</CustomSectionLink>}
            className="max-md:order-1"
          >
            <ul className="divide-y border-t">
              {dashboard.renewals.map((renewal) => (
                <CustomRenewalRow
                  key={renewal.member_id}
                  memberId={renewal.member_id}
                  name={renewal.name}
                  detail={`${renewal.package_name}, ${formatPhone(renewal.contact_number)}`}
                  status={renewal.status}
                />
              ))}
            </ul>
          </CustomSection>
        }
        side={
          <>
            <CustomPeakHours
              description={dashboard.peak_hours_note}
              hours={dashboard.peak_hours}
              className="max-md:order-3"
            />
            <CustomSection title="Payments today" className="max-md:order-4">
              <CustomDetailList
                items={[
                  { label: 'Memberships', value: formatPeso(dashboard.memberships_total) },
                  { label: 'Walk-ins and day passes', value: formatPeso(dashboard.walk_ins_total) },
                  { label: 'Total', value: formatPeso(dashboard.payments_total), isTotal: true },
                ]}
              />
            </CustomSection>
          </>
        }
      />
    </>
  );
};

export default CustomStaffDashboard;
