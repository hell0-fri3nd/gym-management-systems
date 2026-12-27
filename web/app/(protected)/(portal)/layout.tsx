import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';

import CustomAppHeader from '@/components/custom/custom-app-header';
import CustomAppShell from '@/components/custom/custom-app-shell';
import CustomSiteFooter from '@/components/custom/custom-site-footer';
import { userData } from '@/data/user';
import { createOnboardingHref } from '@/lib/onboarding';
import { getCurrentUser } from '@/lib/session';
import { HOME_PATH } from '@/lib/sign-in-paths';

type PortalLayoutProps = {
  children: ReactNode;
};

const PortalLayout = async ({ children }: PortalLayoutProps) => {
  const { name, roles } = await getCurrentUser();
  const { has_pin: hasPin } = await userData.getPinStatus();

  if (!hasPin) redirect(createOnboardingHref('pin', HOME_PATH));

  return (
    <CustomAppShell roles={roles} header={<CustomAppHeader name={name} roles={roles} />} footer={<CustomSiteFooter />}>
      {children}
    </CustomAppShell>
  );
};

export default PortalLayout;
