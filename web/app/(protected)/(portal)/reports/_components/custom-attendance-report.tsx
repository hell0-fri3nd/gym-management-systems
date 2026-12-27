import CustomSection from '@/components/custom/custom-section';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { addDays, formatDate, formatShortDate } from '@/lib/format';
import { countDays, describeCount, describeMembership, formatHour } from '@/lib/report-copy';
import type { AttendanceReport } from '@/types/report';

import { formatAverage, getWeekdayLabel } from '../_lib/busy-hours';
import CustomBusiestHours from './custom-busiest-hours';
import CustomReportStats from './custom-report-stats';
import CustomReportTable from './custom-report-table';

type CustomAttendanceReportProps = {
  report: AttendanceReport;
  today: string;
};

const formatLastVisit = (date: string | null, today: string) =>
  date
    ? `${formatDate(date, { month: 'short', day: 'numeric', year: 'numeric' })}, ${describeCount(countDays(date, today), 'day', 'days')} ago`
    : 'Never came';

const CustomAttendanceReport = ({ report, today }: CustomAttendanceReportProps) => {
  const { busiest, inactive_members: inactiveMembers } = report;
  const yesterday = addDays(today, -1);
  const lastCountedDay = report.ends_on < yesterday ? report.ends_on : yesterday;

  return (
    <>
      <CustomReportStats
        stats={[
          {
            label: 'Check-ins',
            value: report.check_ins.toLocaleString('en-US'),
            hint: report.period === 'month' ? `About ${formatAverage(report.check_ins_per_day)} a day` : undefined,
          },
          { label: 'Members who came', value: String(report.members_who_came), hint: `${describeCount(report.active_members, 'active member', 'active members')} now` },
          { label: 'Walk-ins', value: String(report.walk_ins), hint: 'Visits by guests' },
          {
            label: 'Busiest time',
            value: busiest ? `${getWeekdayLabel(busiest.weekday)}, ${formatHour(busiest.hour)}` : 'None yet',
            hint: busiest ? `About ${formatAverage(busiest.average_check_ins)} check-ins` : `No check-ins in the 4 weeks up to ${formatShortDate(lastCountedDay)}`,
          },
        ]}
      />
      <CustomBusiestHours
        busyHours={report.busy_hours}
        busiest={busiest}
        lastDay={lastCountedDay}
      />
      <CustomSection title="Members who stopped coming">
        {inactiveMembers.length > 0 && (
          <CustomReportTable
            label="Members who stopped coming"
            columns={['Member', 'Last visit', 'Membership']}
            isLastColumnRight
            rows={inactiveMembers.map((member) => ({
              id: member.member_id,
              title: member.name,
              cells: [
                formatLastVisit(member.last_visit_on, today),
                <CustomStatusBadge
                  key="status"
                  appearance="plain"
                  {...describeMembership({ state: member.membership_state, ends_on: member.membership_ends_on }, today)}
                />,
              ],
            }))}
          />
        )}
        <p className="text-sm text-muted-foreground">
          {inactiveMembers.length > 0
            ? 'Active members with no visit in the 3 weeks up to today. A good list for a friendly call.'
            : 'Nobody. Every active member came in the 3 weeks up to today, or joined in that time.'}
        </p>
      </CustomSection>
    </>
  );
};

export default CustomAttendanceReport;
