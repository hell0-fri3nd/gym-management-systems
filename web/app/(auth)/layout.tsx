import { type ReactNode, Suspense } from 'react';

import CustomLogoMark from '@/components/custom/custom-logo-mark';
import CustomSiteFooter from '@/components/custom/custom-site-footer';
import CustomThemeSwitch from '@/components/custom/custom-theme-switch';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

import CustomGymNow from './_components/custom-gym-now';

type AuthLayoutProps = {
  children: ReactNode;
};

const PANEL_CLASS = 'lg:col-start-2 lg:row-span-2 lg:row-start-1';

const AuthLayout = ({ children }: AuthLayoutProps) => (
  <>
    <div className="grid min-h-svh flex-1 grid-cols-1 grid-rows-[auto_auto_1fr] gap-6 px-5 py-8 md:px-10 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-0 lg:py-3 lg:pr-3">
      <div className="flex items-center justify-between gap-4 lg:pt-5">
        <p className="flex items-center gap-2.5 text-sm font-semibold">
          <CustomLogoMark />
          Gym Management System
        </p>
        <CustomThemeSwitch />
      </div>
      <Suspense fallback={<Skeleton className={cn('h-32 rounded-2xl md:h-60 lg:h-auto', PANEL_CLASS)} />}>
        <CustomGymNow className={PANEL_CLASS} />
      </Suspense>
      <main className="flex min-w-0 flex-col lg:col-start-1 lg:row-start-2 lg:pb-7">{children}</main>
    </div>
    <CustomSiteFooter />
  </>
);

export default AuthLayout;
