import Link from 'next/link';
import { Calculator, CalendarPlus, History } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomPeakHours from '@/components/custom/custom-peak-hours';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { formatGymTime, toGymDate } from '@/lib/clock';
import { formatLongDate } from '@/lib/format';
import { describeMembership, formatDayLabel } from '@/lib/report-copy';
import type { MemberDashboard } from '@/types/dashboard';
import type { RenewalNotice } from '@/types/notification';
import type { Visit } from '@/types/visit';

import { countMinutes } from '../_lib/coach-sessions';
import { createHoursNow, describeGymNow, describePeak } from '../_lib/gym-hours';
import { groupVisitsByDay } from '../_lib/member-visits';
import CustomDashboardColumns from './custom-dashboard-columns';
import CustomListRow from './custom-list-row';
import CustomMemberStats from './custom-member-stats';
import CustomMembershipPanel from './custom-membership-panel';
import CustomRenewalNotice from './custom-renewal-notice';
import CustomSectionLink from './custom-section-link';

type CustomMemberDashboardProps = {
  name: string;
  dashboard: MemberDashboard;
  renewalNotice: RenewalNotice | null;
  visit: Visit | null;
};

const createNoticeCopy = ({ package_name: packageName, ends_on: endsOn }: RenewalNotice, today: string) => {
  const isOver = endsOn < today;
  const { label } = describeMembership({ state: isOver ? 'expired' : 'expiring', ends_on: endsOn }, today);

  return {
    title: `Your membership ${label.charAt(0).toLowerCase()}${label.slice(1)}`,
    body: `${packageName}, ${isOver ? 'ended' : 'until'} ${formatDayLabel(endsOn)}. Renew at the front desk with cash or GCash.`,
  };
};

const CustomMemberDashboard = ({ name, dashboard, renewalNotice, visit }: CustomMemberDashboardProps) => {
  const { today, next_session: nextSession, recent_visits: visits, gym_status: gymStatus } = dashboard;

  return (
    <>
      <CustomPageHeader
        title={`Hi, ${name.split(' ')[0]}`}
        description={formatLongDate(today)}
        actions={
          <Button asChild variant="ghost" className="max-md:hidden">
            <Link href="/calculators">
              <Calculator aria-hidden="true" />
              BMI and TDEE calculators
            </Link>
          </Button>
        }
      />
      {renewalNotice && (
        <CustomRenewalNotice
          notificationId={renewalNotice.notification_id}
          {...createNoticeCopy(renewalNotice, today)}
        />
      )}
      <CustomMemberStats dashboard={dashboard} />
      <CustomDashboardColumns
        main={
          <>
            <CustomSection title="Membership" className="max-md:order-1">
              <CustomMembershipPanel membership={dashboard.membership} today={today} visit={visit} />
            </CustomSection>
            <CustomSection
              title="Recent visits"
              action={<CustomSectionLink href="/visits">All attendance</CustomSectionLink>}
              className="max-md:order-5"
            >
              {visits.length > 0 ? (
                <CustomDetailList items={groupVisitsByDay(visits)} />
              ) : (
                <CustomEmptyState icon={History} title="No visits yet" hint="Your check-ins show here." />
              )}
            </CustomSection>
          </>
        }
        side={
          <>
            <CustomPeakHours
              title="Gym right now"
              description={`${describeGymNow(gymStatus)} ${describePeak(gymStatus, today)}`}
              hours={createHoursNow(gymStatus, today)}
              className="max-md:order-2"
            />
            <CustomSection
              title="Next coaching session"
              action={<CustomSectionLink href="/coaching">Coaching</CustomSectionLink>}
              className="max-md:order-3"
            >
              {nextSession ? (
                <ul className="border-t">
                  <CustomListRow
                    title={`${formatLongDate(toGymDate(nextSession.starts_at))}, ${formatGymTime(nextSession.starts_at)}`}
                    detail={[
                      nextSession.type,
                      `${countMinutes(nextSession.starts_at, nextSession.ends_at)} min`,
                      nextSession.coach_name && `with ${nextSession.coach_name}`,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  />
                </ul>
              ) : (
                <CustomEmptyState icon={CalendarPlus} title="No session booked" />
              )}
            </CustomSection>
          </>
        }
      />
    </>
  );
};

export default CustomMemberDashboard;
