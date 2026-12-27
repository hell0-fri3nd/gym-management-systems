import Link from 'next/link';
import { CalendarDays, CalendarPlus, Clock, ContactRound, Dumbbell } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomSection from '@/components/custom/custom-section';
import CustomStatRow from '@/components/custom/custom-stat-row';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';
import { formatLongDate, SAMPLE_TODAY } from '@/lib/format';
import { describeChange } from '@/lib/report-copy';
import type { CoachDashboard } from '@/types/dashboard';

import CustomCoachSessions from './custom-coach-sessions';
import CustomDashboardColumns from './custom-dashboard-columns';
import CustomListRow from './custom-list-row';
import CustomSectionLink from './custom-section-link';

type CustomCoachDashboardProps = {
  dashboard: CoachDashboard;
};

const CustomCoachDashboard = ({ dashboard }: CustomCoachDashboardProps) => (
  <>
    <CustomPageHeader
      title="Today"
      description={`${formatLongDate(SAMPLE_TODAY)}. Sample data.`}
      actions={
        <>
          <Button variant="ghost" disabled>
            <ContactRound aria-hidden="true" />
            My clients
            <span className="text-xs font-normal">Not built yet</span>
          </Button>
          <Button asChild className="max-md:order-first">
            <Link href="/schedule">
              <CalendarPlus aria-hidden="true" />
              Add session
            </Link>
          </Button>
        </>
      }
    />
    <CustomStatRow
      className="max-md:order-4"
      stats={[
        { label: 'Sessions today', icon: <Dumbbell aria-hidden="true" />, value: String(dashboard.sessions_today), hint: `${dashboard.sessions_done} done, ${dashboard.sessions_today - dashboard.sessions_done} to go` },
        { label: 'Next session', icon: <Clock aria-hidden="true" />, value: dashboard.next_session_time, hint: dashboard.next_session_detail },
        { label: 'Active clients', icon: <ContactRound aria-hidden="true" />, value: String(dashboard.active_clients), hint: `${dashboard.new_clients} started this month` },
        { label: 'Sessions this week', icon: <CalendarDays aria-hidden="true" />, value: String(dashboard.sessions_this_week), hint: describeChange(dashboard.sessions_change, 'last week') },
      ]}
    />
    <CustomDashboardColumns
      main={
        <CustomSection
          title="Today's schedule"
          action={<CustomSectionLink href="/schedule">Full schedule</CustomSectionLink>}
          className="max-md:order-1"
        >
          <CustomCoachSessions sessions={dashboard.sessions} />
          <p className="text-sm text-muted-foreground">
            A client with an expired membership has to renew at the front desk before the session.
          </p>
        </CustomSection>
      }
      side={
        <>
          <CustomSection title="Sessions left" className="max-md:order-2">
            <ul className="divide-y border-t">
              {dashboard.clients.map((client) => {
                const label = `${client.sessions_left} of ${client.sessions_total} left`;

                return (
                  <CustomListRow key={client.member_id} title={client.name} detail={`Last session ${client.last_session_label}`}>
                    {client.is_running_low ? (
                      <CustomStatusBadge appearance="plain" tone="expiring" label={label} />
                    ) : (
                      <span className="text-muted-foreground">{label}</span>
                    )}
                  </CustomListRow>
                );
              })}
            </ul>
          </CustomSection>
          <CustomSection title="Free today" className="max-md:order-3">
            <CustomDetailList
              items={dashboard.free_times.map((time) => ({ label: time.time_label, value: `${time.minutes} min` }))}
            />
          </CustomSection>
        </>
      }
    />
  </>
);

export default CustomCoachDashboard;
