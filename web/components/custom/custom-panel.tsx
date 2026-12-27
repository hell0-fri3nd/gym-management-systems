import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type CustomPanelProps = {
  title?: string;
  children: ReactNode;
  className?: string;
};

const CustomPanel = ({ title, children, className }: CustomPanelProps) => (
  <section className={cn('flex min-w-0 flex-col gap-4 rounded-2xl bg-muted p-5 md:p-6', className)}>
    {title && <h2 className="text-lg font-semibold">{title}</h2>}
    {children}
  </section>
);

export default CustomPanel;
