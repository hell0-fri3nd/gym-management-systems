import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type CustomSignInFrameProps = {
  title: string;
  description: string;
  footer: string;
  children: ReactNode;
  className?: string;
};

const CustomSignInFrame = ({ title, description, footer, children, className }: CustomSignInFrameProps) => (
  <>
    <div className={cn('mx-auto flex w-full flex-1 flex-col gap-8 py-12 md:max-w-105 lg:justify-center', className)}>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
    <p className="text-center text-sm text-muted-foreground lg:text-left">{footer}</p>
  </>
);

export default CustomSignInFrame;
