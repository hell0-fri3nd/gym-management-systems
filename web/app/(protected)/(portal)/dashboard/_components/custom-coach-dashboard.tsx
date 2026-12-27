import Link from 'next/link';
import { CalendarDays, CalendarPlus, Clock, ContactRound } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { formatGymTime } from '@/lib/clock';
import { formatLongDate } from '@/lib/format';
import type { CoachDashboard } from '@/types/dashboard';

import { countMinutes, createSessionRows } from '../_lib/coach-sessions';
import CustomCoachClients from './custom-coach-clients';
import CustomCoachSessions from './custom-coach-sessions';
import CustomCoachStats from './custom-coach-stats';
import CustomDashboardColumns from './custom-dashboard-columns';
import CustomSectionLink from './custom-section-link';

type CustomCoachDashboardProps = {
  dashboard: CoachDashboard;
};

const CustomCoachDashboard = ({ dashboard }: CustomCoachDashboardProps) => {
  const { today, schedule, clients, free_times: freeTimes } = dashboard;

  return (
    <>
      <CustomPageHeader
        title="Today"
        description={formatLongDate(today)}
        actions={
          <>
            <Button asChild variant="ghost">
              <Link href="/clients">
                <ContactRound aria-hidden="true" />
                My clients
              </Link>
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
      <CustomCoachStats dashboard={dashboard} />
      <CustomDashboardColumns
        main={
          <CustomSection
            title="Today's schedule"
            action={<CustomSectionLink href="/schedule">Full schedule</CustomSectionLink>}
            className="max-md:order-1"
          >
            {schedule.today.length > 0 ? (
              <CustomCoachSessions sessions={createSessionRows(schedule)} />
            ) : (
              <CustomEmptyState icon={CalendarDays} title="No sessions today" />
            )}
            <p className="text-sm text-muted-foreground">
              A client with an expired membership has to renew at the front desk before the session.
            </p>
          </CustomSection>
        }
        side={
          <>
            <CustomSection title="Sessions left" className="max-md:order-2">
              <CustomCoachClients clients={clients} today={today} />
            </CustomSection>
            <CustomSection title="Free today" className="max-md:order-3">
              {freeTimes.length > 0 ? (
                <CustomDetailList
                  items={freeTimes.map((time) => ({
                    label: formatGymTime(time.starts_at),
                    value: `${countMinutes(time.starts_at, time.ends_at)} min`,
                  }))}
                />
              ) : (
                <CustomEmptyState icon={Clock} title="No free times left today" />
              )}
            </CustomSection>
          </>
        }
      />
    </>
  );
};

export default CustomCoachDashboard;
