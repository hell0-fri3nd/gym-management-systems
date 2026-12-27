import CustomBarChart from '@/components/custom/custom-bar-chart';
import CustomSection from '@/components/custom/custom-section';
import { formatPeso, formatShortDate } from '@/lib/format';
import { describeChange, formatDayLabel } from '@/lib/report-copy';
import type { SalesMonth } from '@/types/report';

import CustomReportStats from './custom-report-stats';
import CustomReportTable from './custom-report-table';

type CustomSalesMonthProps = {
  sales: SalesMonth;
};

const AXIS_LABELS = ['Dec 1', 'Dec 8', 'Dec 15', 'Dec 22', 'Dec 26'];

const CustomSalesMonth = ({ sales }: CustomSalesMonthProps) => {
  const highest = sales.daily_totals.toSorted((first, second) => Number(second.total) - Number(first.total)).at(0);
  const highestLabel = highest && `Highest: ${formatShortDate(highest.date)}, ${formatPeso(highest.total)}`;

  return (
    <>
      <CustomReportStats
        stats={[
          { label: 'Total sales', value: formatPeso(sales.total), hint: describeChange(`${sales.change_percent}%`, 'November') },
          { label: 'Memberships', value: formatPeso(sales.memberships_total), hint: `${sales.memberships_sold} sold` },
          { label: 'Walk-ins and day passes', value: formatPeso(sales.walk_ins_total), hint: `${sales.walk_ins_sold} sold` },
          { label: 'Cancelled', value: String(sales.cancelled_count), hint: `${formatPeso(sales.cancelled_total)}, not counted` },
        ]}
      />
      <CustomSection title="Sales per day" action={highestLabel}>
        <CustomBarChart
          points={sales.daily_totals.map((day) => ({
            label: formatShortDate(day.date),
            value: Number(day.total),
            isHighlighted: day.date === highest?.date,
          }))}
          summary={`Sales for each day this month. ${highestLabel ?? ''}`}
          unit="Pesos"
          axisLabels={AXIS_LABELS}
        />
      </CustomSection>
      <CustomSection title="Last 7 days">
        <CustomReportTable
          label="Last 7 days"
          columns={['Date', 'Memberships', 'Walk-ins', 'Cancelled', 'Total']}
          isLastColumnRight
          rows={sales.days.map((day) => ({
            id: day.date,
            title: formatDayLabel(day.date),
            cells: [
              formatPeso(day.memberships),
              formatPeso(day.walk_ins),
              day.cancelled === '0.00' ? (
                <span key="cancelled" className="text-muted-foreground">None</span>
              ) : (
                formatPeso(day.cancelled)
              ),
              formatPeso(day.total),
            ],
          }))}
        />
        <p className="text-sm text-muted-foreground">
          Showing {sales.days.length} of {sales.daily_totals.length} days. Download CSV for every payment with who received it.
        </p>
      </CustomSection>
    </>
  );
};

export default CustomSalesMonth;
