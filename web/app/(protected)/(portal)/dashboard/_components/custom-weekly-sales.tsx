import CustomBarChart from '@/components/custom/custom-bar-chart';
import CustomSection from '@/components/custom/custom-section';
import { formatDate, formatPeso, formatShortDate } from '@/lib/format';
import type { AdminDashboard } from '@/types/dashboard';

type CustomWeeklySalesProps = {
  weeks: AdminDashboard['weekly_sales'];
  className?: string;
};

const CustomWeeklySales = ({ weeks, className }: CustomWeeklySalesProps) => {
  const highest = Math.max(...weeks.map((week) => Number(week.total)));
  const points = weeks.map((week) => ({
    label: `${formatShortDate(week.start_date)} to ${formatDate(week.end_date, { day: 'numeric' })}`,
    value: Number(week.total),
    isHighlighted: Number(week.total) === highest,
  }));

  return (
    <CustomSection title="Sales by week" className={className}>
      <CustomBarChart points={points} summary="Sales for each week this month. The highest week is in yellow." className="h-24" />
      <ul className="grid grid-cols-4 gap-2 text-xs text-muted-foreground">
        {weeks.map((week, index) => (
          <li key={week.start_date} className="flex min-w-0 flex-col gap-1">
            <span>{points[index].label}</span>
            <span className="tabular-nums">{formatPeso(week.total)}</span>
          </li>
        ))}
      </ul>
    </CustomSection>
  );
};

export default CustomWeeklySales;
