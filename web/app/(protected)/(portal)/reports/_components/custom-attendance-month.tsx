import CustomSection from '@/components/custom/custom-section';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { formatShortDate } from '@/lib/format';
import type { AttendanceMonth } from '@/types/report';

import CustomBusiestHours from './custom-busiest-hours';
import CustomReportStats from './custom-report-stats';
import CustomReportTable from './custom-report-table';

type CustomAttendanceMonthProps = {
  attendance: AttendanceMonth;
};

const CustomAttendanceMonth = ({ attendance }: CustomAttendanceMonthProps) => (
  <>
    <CustomReportStats
      stats={[
        { label: 'Check-ins', value: attendance.check_ins.toLocaleString('en-US'), hint: `About ${attendance.check_ins_per_day} a day` },
        { label: 'Members who came', value: String(attendance.members_who_came), hint: `Of ${attendance.active_members} active members` },
        { label: 'Walk-ins', value: String(attendance.walk_ins), hint: 'Day passes' },
        { label: 'Busiest time', value: `${attendance.busiest_day}, ${attendance.busiest_hour}`, hint: `About ${attendance.busiest_check_ins} check-ins` },
      ]}
    />
    <CustomBusiestHours attendance={attendance} />
    <CustomSection title="Members who stopped coming">
      <CustomReportTable
        label="Members who stopped coming"
        columns={['Member', 'Last visit', 'Membership']}
        isLastColumnRight
        rows={attendance.inactive_members.map((member) => ({
          id: member.id,
          title: member.name,
          cells: [
            `${formatShortDate(member.last_visit)}, ${member.days_since_visit} days ago`,
            <CustomStatusBadge key="status" appearance="plain" {...member.status} />,
          ],
        }))}
      />
      <p className="text-sm text-muted-foreground">
        Active members with no visit in 3 weeks. A good list for a friendly call.
      </p>
    </CustomSection>
  </>
);

export default CustomAttendanceMonth;
