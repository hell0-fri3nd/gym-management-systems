import Link from 'next/link';

import CustomDownloadButton from '@/components/custom/custom-download-button';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { describeCount, formatDaysOfMonth } from '@/lib/report-copy';
import type { AdminDashboard } from '@/types/dashboard';

import CustomAdminStats from './custom-admin-stats';
import CustomDashboardColumns from './custom-dashboard-columns';
import CustomListRow from './custom-list-row';
import CustomPackageSales from './custom-package-sales';
import CustomSectionLink from './custom-section-link';
import CustomStaffAccounts from './custom-staff-accounts';
import CustomWeeklySales from './custom-weekly-sales';

type CustomAdminDashboardProps = {
  dashboard: AdminDashboard;
};

const CustomAdminDashboard = ({ dashboard }: CustomAdminDashboardProps) => {
  const { starts_on: startsOn, ends_on: today } = dashboard;
  const dueCount = dashboard.expiring_members + dashboard.expired_members;

  return (
    <>
      <CustomPageHeader
        title="This month"
        description={formatDaysOfMonth(startsOn, today)}
        actions={
          <CustomDownloadButton
            href={`/reports/download?tab=sales&period=month&date=${today}`}
            fileName={`gym-sales-${today.slice(0, 7)}.csv`}
            variant="ghost"
          >
            Download report
          </CustomDownloadButton>
        }
      />
      <CustomAdminStats dashboard={dashboard} />
      <CustomDashboardColumns
        main={
          <>
            <CustomPackageSales sales={dashboard.package_sales} total={dashboard.sales_total} className="max-md:order-2" />
            <CustomWeeklySales weeks={dashboard.weekly_sales} className="max-md:order-3" />
          </>
        }
        side={
          <>
            <CustomSection title="To review" className="max-md:order-1">
              <ul className="divide-y border-t">
                <CustomListRow
                  title={describeCount(dashboard.cancelled_payments.count, 'cancelled payment', 'cancelled payments')}
                  detail="This month"
                >
                  <Button asChild variant="secondary" size="sm">
                    <Link href="/payments" aria-label="Review cancelled payments">Review</Link>
                  </Button>
                </CustomListRow>
                <CustomListRow
                  title={describeCount(dueCount, 'membership due for renewal', 'memberships due for renewal')}
                  detail={`${dashboard.expiring_members} expiring, ${dashboard.expired_members} already expired`}
                >
                  <Button asChild variant="secondary" size="sm">
                    <Link href="/members?status=expiring" aria-label="View memberships due for renewal">View</Link>
                  </Button>
                </CustomListRow>
              </ul>
            </CustomSection>
            <CustomSection
              title="Staff accounts"
              action={<CustomSectionLink href="/staff-accounts">Manage</CustomSectionLink>}
              className="max-md:order-4"
            >
              <CustomStaffAccounts accounts={dashboard.staff_accounts} today={today} />
            </CustomSection>
          </>
        }
      />
    </>
  );
};

export default CustomAdminDashboard;
