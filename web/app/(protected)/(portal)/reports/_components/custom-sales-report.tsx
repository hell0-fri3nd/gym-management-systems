import { ReceiptText } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { formatPeso } from '@/lib/format';
import { describeChange, formatPreviousMonth } from '@/lib/report-copy';
import type { SalesReport } from '@/types/report';

import CustomReportStats from './custom-report-stats';
import CustomSalesByStaff from './custom-sales-by-staff';
import CustomSalesPerDay from './custom-sales-per-day';

type CustomSalesReportProps = {
  report: SalesReport;
};

const getChangeHint = ({ period, starts_on: startsOn, change_percent: change }: SalesReport) => {
  const before = period === 'day' ? 'the day before' : formatPreviousMonth(startsOn);

  return change === null ? `No sales ${period === 'day' ? '' : 'in '}${before}` : describeChange(change, before, '%');
};

const CustomSalesReport = ({ report }: CustomSalesReportProps) => {
  const { summary, days, staff, period } = report;
  const hasPayments = days.some((day) => day.cancelled.count > 0) || staff.length > 0;

  return (
    <>
      <CustomReportStats
        stats={[
          { label: 'Total sales', value: formatPeso(summary.total), hint: getChangeHint(report) },
          { label: 'Memberships', value: formatPeso(summary.memberships.total), hint: `${summary.memberships.count} sold` },
          { label: 'Walk-ins and day passes', value: formatPeso(summary.day_passes.total), hint: `${summary.day_passes.count} sold` },
          { label: 'Coaching', value: formatPeso(summary.coaching.total), hint: `${summary.coaching.count} sold` },
          { label: 'Cancelled', value: String(summary.cancelled.count), hint: `${formatPeso(summary.cancelled.total)}, not counted` },
        ]}
      />
      {hasPayments ? (
        <>
          {period === 'month' && <CustomSalesPerDay days={days} />}
          <CustomSalesByStaff staff={staff} />
        </>
      ) : (
        <CustomEmptyState
          icon={ReceiptText}
          title={`No payments ${period === 'day' ? 'on this day' : 'in this month'}`}
          hint="Pick another date to see its sales."
        />
      )}
    </>
  );
};

export default CustomSalesReport;
