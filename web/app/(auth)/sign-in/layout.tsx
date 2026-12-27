import type { ReactNode } from 'react';

import CustomGymNowPanel from '@/components/custom/custom-gym-now-panel';
import CustomLogoMark from '@/components/custom/custom-logo-mark';
import CustomSiteFooter from '@/components/custom/custom-site-footer';
import CustomThemeSwitch from '@/components/custom/custom-theme-switch';
import { accountData } from '@/data/account';

type SignInLayoutProps = {
  children: ReactNode;
};

const SignInLayout = async ({ children }: SignInLayoutProps) => {
  const gym = await accountData.getGymNow();

  return (
    <>
      <div className="grid min-h-svh flex-1 grid-cols-1 grid-rows-[auto_auto_1fr] gap-6 px-5 py-8 md:px-10 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-0 lg:py-3 lg:pr-3">
        <div className="flex items-center justify-between gap-4 lg:pt-5">
          <p className="flex items-center gap-2.5 text-sm font-semibold">
            <CustomLogoMark />
            Gym Management System
          </p>
          <CustomThemeSwitch />
        </div>
        <CustomGymNowPanel gym={gym} className="lg:col-start-2 lg:row-span-2 lg:row-start-1" />
        <main className="flex min-w-0 flex-col lg:col-start-1 lg:row-start-2 lg:pb-7">{children}</main>
      </div>
      <CustomSiteFooter />
    </>
  );
};

export default SignInLayout;
