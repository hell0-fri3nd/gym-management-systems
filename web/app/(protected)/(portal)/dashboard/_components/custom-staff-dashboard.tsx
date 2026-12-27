import Link from 'next/link';
import { BellRing, UserRoundCheck, UserRoundPlus } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomPeakHours from '@/components/custom/custom-peak-hours';
import CustomRenewalRow from '@/components/custom/custom-renewal-row';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { formatLongDate, formatPeso, formatPhone } from '@/lib/format';
import { describeMembership } from '@/lib/report-copy';
import type { StaffDashboard } from '@/types/dashboard';

import { createPeakHours, describePeak } from '../_lib/gym-hours';
import CustomDashboardColumns from './custom-dashboard-columns';
import CustomSectionLink from './custom-section-link';
import CustomStaffStats from './custom-staff-stats';

type CustomStaffDashboardProps = {
  dashboard: StaffDashboard;
};

const CustomStaffDashboard = ({ dashboard }: CustomStaffDashboardProps) => {
  const { today, sales, renewals, gym_status: gymStatus } = dashboard;
  const dueCount = dashboard.expiring_members + dashboard.expired_members;

  return (
    <>
      <CustomPageHeader
        title="Today"
        description={formatLongDate(today)}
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
      <CustomStaffStats dashboard={dashboard} dueCount={dueCount} />
      <CustomDashboardColumns
        main={
          <CustomSection
            title="Due for renewal"
            action={
              dueCount > 0 && <CustomSectionLink href="/members?status=expiring">View all {dueCount}</CustomSectionLink>
            }
            className="max-md:order-1"
          >
            {renewals.length > 0 ? (
              <ul className="divide-y border-t">
                {renewals.map((renewal) => (
                  <CustomRenewalRow
                    key={renewal.member_id}
                    memberId={renewal.member_id}
                    name={renewal.name}
                    detail={[renewal.package_name, renewal.contact_number && formatPhone(renewal.contact_number)]
                      .filter(Boolean)
                      .join(', ')}
                    status={describeMembership(renewal, today)}
                  />
                ))}
              </ul>
            ) : (
              <CustomEmptyState icon={BellRing} title="Nobody is due for renewal" />
            )}
          </CustomSection>
        }
        side={
          <>
            <CustomPeakHours
              description={describePeak(gymStatus, today)}
              hours={createPeakHours(gymStatus, today)}
              className="max-md:order-3"
            />
            <CustomSection
              title="Your payments today"
              description="Only the payments you received."
              className="max-md:order-4"
            >
              <CustomDetailList
                items={[
                  { label: 'Memberships', value: formatPeso(sales.memberships.total) },
                  { label: 'Walk-ins and day passes', value: formatPeso(sales.day_passes.total) },
                  { label: 'Coaching', value: formatPeso(sales.coaching.total) },
                  { label: 'Total', value: formatPeso(sales.total), isTotal: true },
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
