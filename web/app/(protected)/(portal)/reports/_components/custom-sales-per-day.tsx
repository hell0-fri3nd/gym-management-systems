import CustomBarChart from '@/components/custom/custom-bar-chart';
import CustomSection from '@/components/custom/custom-section';
import { formatPeso, formatShortDate } from '@/lib/format';
import { formatDayLabel, pickAxisLabels } from '@/lib/report-copy';
import type { SalesReport } from '@/types/report';

import CustomReportTable from './custom-report-table';

type CustomSalesPerDayProps = {
  days: SalesReport['days'];
};

const DAYS_SHOWN = 7;
const AXIS_LABEL_COUNT = 5;

const findHighest = (days: SalesReport['days']) => {
  const highest = days.toSorted((first, second) => Number(second.total) - Number(first.total)).at(0);

  return highest && Number(highest.total) > 0 ? highest : undefined;
};

const CustomSalesPerDay = ({ days }: CustomSalesPerDayProps) => {
  const highest = findHighest(days);
  const highestLabel = highest && `Highest: ${formatShortDate(highest.day)}, ${formatPeso(highest.total)}`;
  const latestDays = days.slice(-DAYS_SHOWN).toReversed();

  return (
    <>
      <CustomSection title="Sales per day" action={highestLabel}>
        <CustomBarChart
          points={days.map((day) => ({
            label: formatShortDate(day.day),
            value: Number(day.total),
            isHighlighted: day.day === highest?.day,
          }))}
          summary={`Sales for each day of the month. ${highestLabel ?? ''}`}
          unit="Pesos"
          axisLabels={pickAxisLabels(days.map((day) => formatShortDate(day.day)), AXIS_LABEL_COUNT)}
        />
      </CustomSection>
      <CustomSection title="Last 7 days">
        <CustomReportTable
          label="Last 7 days"
          columns={['Date', 'Memberships', 'Walk-ins', 'Coaching', 'Cancelled', 'Total']}
          isLastColumnRight
          rows={latestDays.map((day) => ({
            id: day.day,
            title: formatDayLabel(day.day),
            cells: [
              formatPeso(day.memberships.total),
              formatPeso(day.day_passes.total),
              formatPeso(day.coaching.total),
              day.cancelled.count === 0 ? (
                <span key="cancelled" className="text-muted-foreground">None</span>
              ) : (
                formatPeso(day.cancelled.total)
              ),
              formatPeso(day.total),
            ],
          }))}
        />
        <p className="text-sm text-muted-foreground">
          Showing {latestDays.length} of {days.length} days. Download CSV for every payment with who received it.
        </p>
      </CustomSection>
    </>
  );
};

export default CustomSalesPerDay;
