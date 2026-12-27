import type { ReactNode } from 'react';

import CustomLogoMark from '@/components/custom/custom-logo-mark';

import CustomLiveClock from './custom-live-clock';

type CustomQrFrameProps = {
  children: ReactNode;
  footer?: string;
};

const CustomQrFrame = ({ children, footer }: CustomQrFrameProps) => (
  <div className="dark flex min-h-svh flex-col justify-between gap-8 bg-background p-6 text-foreground md:p-12">
    <header className="flex items-center justify-between gap-4">
      <p className="flex items-center gap-3 text-lg font-semibold">
        <CustomLogoMark />
        Gym Management System
      </p>
      <p className="shrink-0 text-muted-foreground tabular-nums">
        <CustomLiveClock />
      </p>
    </header>
    {children}
    <p className="text-center text-muted-foreground">{footer}</p>
  </div>
);

export default CustomQrFrame;
