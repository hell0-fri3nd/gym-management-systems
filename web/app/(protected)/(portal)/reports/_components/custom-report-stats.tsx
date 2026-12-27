import CustomStatRow from '@/components/custom/custom-stat-row';

type CustomReportStatsProps = {
  stats: { label: string; value: string; hint?: string }[];
};

const CustomReportStats = ({ stats }: CustomReportStatsProps) => (
  <CustomStatRow stats={stats} className="grid-cols-2 gap-x-4 border-t-0 pt-0 md:gap-x-8" />
);

export default CustomReportStats;
