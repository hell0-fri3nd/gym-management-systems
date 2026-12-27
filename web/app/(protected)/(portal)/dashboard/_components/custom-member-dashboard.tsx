import Link from 'next/link';
import { Calculator, CalendarCheck, Dumbbell, History } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomPeakHours from '@/components/custom/custom-peak-hours';
import CustomSection from '@/components/custom/custom-section';
import CustomStatRow from '@/components/custom/custom-stat-row';
import { Button } from '@/components/ui/button';
import { formatDate, formatLongDate, formatShortDate, SAMPLE_TODAY } from '@/lib/format';
import { describeChange, formatDayLabel } from '@/lib/report-copy';
import type { MemberDashboard } from '@/types/dashboard';

import CustomDashboardColumns from './custom-dashboard-columns';
import CustomListRow from './custom-list-row';
import CustomMembershipPanel from './custom-membership-panel';
import CustomRenewalNotice from './custom-renewal-notice';
import CustomSectionLink from './custom-section-link';

type CustomMemberDashboardProps = {
  dashboard: MemberDashboard;
};

const CustomMemberDashboard = ({ dashboard }: CustomMemberDashboardProps) => {
  const { next_session: nextSession, recent_visits: visits, coach_name: coachName } = dashboard;
  const lastVisit = visits.at(0);

  return (
    <>
      <CustomPageHeader
        title={`Hi, ${dashboard.first_name}`}
        description={`${formatLongDate(SAMPLE_TODAY)}. Sample data.`}
        actions={
          <Button asChild variant="ghost" className="max-md:hidden">
            <Link href="/calculators">
              <Calculator aria-hidden="true" />
              BMI and TDEE calculators
            </Link>
          </Button>
        }
      />
      <CustomRenewalNotice
        title={`Your membership ends in ${dashboard.days_left} days`}
        body={`${dashboard.package_name}, until ${formatDayLabel(dashboard.end_date)}. Renew at the front desk with cash or GCash.`}
      />
      <CustomStatRow
        className="max-md:order-4"
        stats={[
          { label: 'Visits this month', icon: <CalendarCheck aria-hidden="true" />, value: String(dashboard.visits_this_month), hint: describeChange(dashboard.visits_change, 'November') },
          {
            label: 'Last visit',
            icon: <History aria-hidden="true" />,
            value: lastVisit ? formatShortDate(lastVisit.date) : 'None yet',
            hint: lastVisit && `${formatDate(lastVisit.date, { weekday: 'long' })}, ${lastVisit.time_label}`,
          },
          { label: 'Coaching sessions', icon: <Dumbbell aria-hidden="true" />, value: `${dashboard.sessions_left} left`, hint: `Of ${dashboard.sessions_total}, with ${coachName}` },
        ]}
      />
      <CustomDashboardColumns
        main={
          <>
            <CustomSection title="Membership" className="max-md:order-1">
              <CustomMembershipPanel
                title={`${dashboard.package_name}, until ${formatLongDate(dashboard.end_date)}`}
                statusLabel={`Expires in ${dashboard.days_left} days`}
              />
            </CustomSection>
            <CustomSection
              title="Recent visits"
              action={<CustomSectionLink href="/visits">All attendance</CustomSectionLink>}
              className="max-md:order-5"
            >
              <CustomDetailList
                items={visits.map((visit) => ({ label: formatLongDate(visit.date), value: visit.time_label }))}
              />
            </CustomSection>
          </>
        }
        side={
          <>
            <CustomPeakHours
              title="Gym right now"
              description={dashboard.peak_hours_note}
              hours={dashboard.peak_hours}
              className="max-md:order-2"
            />
            <CustomSection title="Next coaching session" className="max-md:order-3">
              <ul className="border-t">
                <CustomListRow
                  title={`${formatLongDate(nextSession.date)}, ${nextSession.time_label}`}
                  detail={`${nextSession.focus}, ${nextSession.minutes} min, with ${coachName}`}
                />
              </ul>
            </CustomSection>
          </>
        }
      />
    </>
  );
};

export default CustomMemberDashboard;
