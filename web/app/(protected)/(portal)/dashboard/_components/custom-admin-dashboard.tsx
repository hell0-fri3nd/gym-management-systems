import Link from 'next/link';
import { Banknote, BellRing, UserRoundPlus, UsersRound } from 'lucide-react';

import CustomDownloadButton from '@/components/custom/custom-download-button';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomSection from '@/components/custom/custom-section';
import CustomStatRow from '@/components/custom/custom-stat-row';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';
import { formatPeso } from '@/lib/format';
import { describeChange } from '@/lib/report-copy';
import type { AdminDashboard } from '@/types/dashboard';

import CustomDashboardColumns from './custom-dashboard-columns';
import CustomListRow from './custom-list-row';
import CustomPackageSales from './custom-package-sales';
import CustomSectionLink from './custom-section-link';
import CustomWeeklySales from './custom-weekly-sales';

type CustomAdminDashboardProps = {
  dashboard: AdminDashboard;
};

const CustomAdminDashboard = ({ dashboard }: CustomAdminDashboardProps) => {
  const dueCount = dashboard.expiring_members + dashboard.expired_members;
  const csv = {
    columns: ['Package', 'Price', 'Sold', 'Total'],
    rows: dashboard.package_sales.map((item) => [item.name, item.price, String(item.sold), item.total]),
  };

  return (
    <>
      <CustomPageHeader
        title="This month"
        description="December 1 to 26. Sample data."
        actions={
          <CustomDownloadButton table={csv} fileName="gym-sales-by-package-2026-12.csv" variant="ghost">
            Download report
          </CustomDownloadButton>
        }
      />
      <CustomStatRow
        stats={[
          { label: 'Sales this month', icon: <Banknote aria-hidden="true" />, value: formatPeso(dashboard.sales_total), hint: describeChange(`${dashboard.sales_change_percent}%`, 'November') },
          { label: 'Active members', icon: <UsersRound aria-hidden="true" />, value: String(dashboard.active_members), hint: describeChange(dashboard.active_members_change, 'last month') },
          { label: 'New members', icon: <UserRoundPlus aria-hidden="true" />, value: String(dashboard.new_members), hint: 'Registered this month' },
          { label: 'Renewed on time', icon: <BellRing aria-hidden="true" />, value: `${dashboard.renewed_on_time_percent}%`, hint: 'Of memberships that ended this month' },
        ]}
      />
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
                <CustomListRow title={`${dashboard.cancelled_payments} cancelled payments`} detail="This month, by staff">
                  <Button asChild variant="secondary" size="sm">
                    <Link href="/payments" aria-label="Review cancelled payments">Review</Link>
                  </Button>
                </CustomListRow>
                <CustomListRow
                  title={`${dueCount} memberships due for renewal`}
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
              <ul className="divide-y border-t">
                {dashboard.staff_accounts.map((account) => (
                  <CustomListRow key={account.id} title={account.name} detail={account.role_label}>
                    <CustomStatusBadge
                      appearance="plain"
                      tone={account.is_signed_in ? 'active' : 'neutral'}
                      label={account.is_signed_in ? 'Signed in' : `Last seen ${account.last_seen_label}`}
                    />
                  </CustomListRow>
                ))}
              </ul>
            </CustomSection>
          </>
        }
      />
    </>
  );
};

export default CustomAdminDashboard;
