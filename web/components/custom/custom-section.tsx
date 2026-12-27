import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type CustomSectionProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

const CustomSection = ({ title, description, action, children, className }: CustomSectionProps) => (
  <section className={cn('flex min-w-0 flex-col gap-4', className)}>
    <div className="flex items-baseline justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="shrink-0 text-sm text-muted-foreground">{action}</div>}
    </div>
    {children}
  </section>
);

export default CustomSection;
