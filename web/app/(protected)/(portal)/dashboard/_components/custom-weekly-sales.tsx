import CustomBarChart from '@/components/custom/custom-bar-chart';
import CustomSection from '@/components/custom/custom-section';
import { formatDate, formatPeso, formatShortDate } from '@/lib/format';
import type { AdminDashboard } from '@/types/dashboard';

type CustomWeeklySalesProps = {
  weeks: AdminDashboard['weekly_sales'];
  className?: string;
};

const formatWeek = (startsOn: string, endsOn: string) =>
  startsOn === endsOn ? formatShortDate(startsOn) : `${formatShortDate(startsOn)} to ${formatDate(endsOn, { day: 'numeric' })}`;

const CustomWeeklySales = ({ weeks, className }: CustomWeeklySalesProps) => {
  const highest = Math.max(...weeks.map((week) => Number(week.total)));
  const points = weeks.map((week) => ({
    label: formatWeek(week.starts_on, week.ends_on),
    value: Number(week.total),
    isHighlighted: highest > 0 && Number(week.total) === highest,
  }));

  return (
    <CustomSection title="Sales by week" className={className}>
      {highest > 0 && (
        <CustomBarChart
          points={points}
          summary="Sales for each week this month. The highest week is in yellow."
          className="h-24"
        />
      )}
      <ul className="grid auto-cols-fr grid-flow-col gap-2 text-xs text-muted-foreground">
        {weeks.map((week) => (
          <li key={week.starts_on} className="flex min-w-0 flex-col gap-1">
            <span>{formatWeek(week.starts_on, week.ends_on)}</span>
            <span className="tabular-nums">{formatPeso(week.total)}</span>
          </li>
        ))}
      </ul>
    </CustomSection>
  );
};

export default CustomWeeklySales;
