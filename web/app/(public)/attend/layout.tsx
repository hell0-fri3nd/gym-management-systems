import type { ReactNode } from 'react';

import CustomLogoMark from '@/components/custom/custom-logo-mark';
import CustomSiteFooter from '@/components/custom/custom-site-footer';

type AttendLayoutProps = {
  children: ReactNode;
};

const AttendLayout = ({ children }: AttendLayoutProps) => (
  <>
    <div className="mx-auto flex min-h-svh w-full max-w-sm flex-1 flex-col gap-8 px-5 py-6">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <CustomLogoMark />
        Gym Management System
      </p>
      {children}
    </div>
    <CustomSiteFooter />
  </>
);

export default AttendLayout;
