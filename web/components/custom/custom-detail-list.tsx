import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type CustomDetailListProps = {
  items: { label: string; value: ReactNode; isTotal?: boolean }[];
  className?: string;
};

const CustomDetailList = ({ items, className }: CustomDetailListProps) => (
  <dl className={cn('flex flex-col divide-y divide-foreground/10 border-t border-foreground/10 text-sm', className)}>
    {items.map((item) => (
      <div key={item.label} className={cn('flex justify-between gap-4 py-3', item.isTotal && 'font-semibold')}>
        <dt className={cn('shrink-0', !item.isTotal && 'text-muted-foreground')}>{item.label}</dt>
        <dd className="min-w-0 text-right wrap-break-word tabular-nums">{item.value}</dd>
      </div>
    ))}
  </dl>
);

export default CustomDetailList;
