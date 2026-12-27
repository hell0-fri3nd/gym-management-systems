import type { ReactNode } from 'react';

import CustomStatCard from '@/components/custom/custom-stat-card';
import { cn } from '@/lib/utils';

type CustomStatRowProps = {
  stats: { label: string; value: string; hint?: string; icon?: ReactNode }[];
  className?: string;
};

const CustomStatRow = ({ stats, className }: CustomStatRowProps) => (
  <dl
    className={cn(
      'grid grid-cols-2 gap-x-4 gap-y-6 border-y py-6 md:gap-8 md:py-8',
      stats.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4',
      className,
    )}
  >
    {stats.map((stat) => (
      <CustomStatCard key={stat.label} {...stat} />
    ))}
  </dl>
);

export default CustomStatRow;
