import type { ReactNode } from 'react';

import { signOut } from '@/actions/auth';
import CustomLogoMark from '@/components/custom/custom-logo-mark';
import CustomSignOutButton from '@/components/custom/custom-sign-out-button';

type OnboardingLayoutProps = {
  children: ReactNode;
};

const OnboardingLayout = ({ children }: OnboardingLayoutProps) => (
  <div className="flex min-h-svh flex-1 flex-col gap-5 px-4 py-3 md:gap-8 md:px-8 md:py-4">
    <header className="flex items-center justify-between gap-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <CustomLogoMark />
        Gym Management System
      </p>
      <form action={signOut}>
        <CustomSignOutButton />
      </form>
    </header>
    <main className="mx-auto flex w-full max-w-md min-w-0 flex-col gap-5 md:gap-8 md:py-8">{children}</main>
  </div>
);

export default OnboardingLayout;
