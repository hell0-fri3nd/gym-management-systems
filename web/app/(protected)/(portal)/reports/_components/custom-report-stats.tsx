import CustomStatRow from '@/components/custom/custom-stat-row';
import { cn } from '@/lib/utils';

type CustomReportStatsProps = {
  stats: { label: string; value: string; hint?: string }[];
};

const CustomReportStats = ({ stats }: CustomReportStatsProps) => (
  <CustomStatRow
    stats={stats}
    className={cn('grid-cols-2 gap-x-4 border-t-0 pt-0 md:gap-x-8', stats.length === 5 && 'lg:grid-cols-3')}
  />
);

export default CustomReportStats;
