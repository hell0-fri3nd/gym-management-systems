import { CalendarCheck, Flame, TrendingUp } from 'lucide-react';

import { formatDate } from '@/lib/format';
import type { VisitSummary } from '@/types/visit';

type CustomVisitStatsProps = {
  summary: VisitSummary;
};

const compareMonths = (summary: VisitSummary) => {
  const difference = summary.month_count - summary.previous_month_count;
  const previousMonth = formatDate(summary.previous_month, { month: 'long' });

  if (difference === 0) return `Same as ${previousMonth}`;

  return `${Math.abs(difference)} ${difference > 0 ? 'more' : 'fewer'} than ${previousMonth}`;
};

const CustomVisitStats = ({ summary }: CustomVisitStatsProps) => {
  const stats = [
    { icon: CalendarCheck, label: 'This month', value: `${summary.month_count} visits`, hint: compareMonths(summary) },
    {
      icon: TrendingUp,
      label: 'This year',
      value: `${summary.year_count} visits`,
      hint: `About ${summary.weekly_average} a week`,
    },
    {
      icon: Flame,
      label: 'Longest streak',
      value: `${summary.longest_streak_weeks} weeks`,
      hint: '3 or more visits a week',
    },
  ];

  return (
    <ul
      aria-label="Visit totals"
      tabIndex={0}
      className="flex gap-3 overflow-x-auto rounded-2xl focus-visible:outline-2 focus-visible:outline-ring md:grid md:grid-cols-3"
    >
      {stats.map(({ icon: Icon, label, value, hint }) => (
        <li key={label} className="flex w-40 shrink-0 flex-col gap-3 rounded-2xl bg-muted p-4 md:w-auto">
          <span className="flex size-8 items-center justify-center rounded-lg bg-background">
            <Icon aria-hidden="true" className="size-4" />
          </span>
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
            <p className="text-sm text-muted-foreground">{hint}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default CustomVisitStats;
