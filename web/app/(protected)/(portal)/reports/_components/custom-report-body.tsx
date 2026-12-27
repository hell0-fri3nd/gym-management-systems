import Link from 'next/link';
import { CalendarX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Button } from '@/components/ui/button';
import { SAMPLE_TODAY } from '@/lib/format';
import { formatMonthLabel } from '@/lib/report-copy';
import type { Report, ReportFilters } from '@/types/report';

import { getReportHref } from '../_lib/report-url';
import CustomAttendanceMonth from './custom-attendance-month';
import CustomSalesDay from './custom-sales-day';
import CustomSalesMonth from './custom-sales-month';
import CustomShiftSummaries from './custom-shift-summaries';

type CustomReportBodyProps = {
  report: Report;
  tab: ReportFilters['tab'];
};

const CustomReportBody = ({ report, tab }: CustomReportBodyProps) => {
  if (report.kind === 'sales-month') return <CustomSalesMonth sales={report.sales} />;
  if (report.kind === 'sales-day') return <CustomSalesDay day={report.day} />;
  if (report.kind === 'attendance') return <CustomAttendanceMonth attendance={report.attendance} />;
  if (report.kind === 'shifts') return <CustomShiftSummaries shifts={report.shifts} />;

  return (
    <CustomEmptyState
      icon={CalendarX}
      title="No sample data for this date"
      hint={`The full sample report is ${formatMonthLabel(SAMPLE_TODAY)}.`}
      action={
        <Button asChild variant="secondary">
          <Link href={getReportHref({ tab, period: 'month', date: SAMPLE_TODAY })}>
            Show {formatMonthLabel(SAMPLE_TODAY)}
          </Link>
        </Button>
      }
    />
  );
};

export default CustomReportBody;
