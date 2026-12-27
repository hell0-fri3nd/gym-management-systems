import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';

import CustomAppHeader from '@/components/custom/custom-app-header';
import CustomAppShell from '@/components/custom/custom-app-shell';
import CustomSiteFooter from '@/components/custom/custom-site-footer';
import { notificationData } from '@/data/notification';
import { userData } from '@/data/user';
import { createOnboardingHref } from '@/lib/onboarding';
import { HOME_PATH } from '@/lib/sign-in-paths';
import { getCurrentUser } from '@/lib/session';

type PortalLayoutProps = {
  children: ReactNode;
};

const PortalLayout = async ({ children }: PortalLayoutProps) => {
  const { name, roles } = await getCurrentUser();
  const { has_pin: hasPin } = await userData.getPinStatus();

  if (!hasPin) redirect(createOnboardingHref('pin', HOME_PATH));

  const notifications = await Promise.all(
    roles.map(async (role) => ({ role, items: await notificationData.list(role) })),
  );

  return (
    <CustomAppShell
      roles={roles}
      header={<CustomAppHeader name={name} roles={roles} notifications={notifications} />}
      footer={<CustomSiteFooter />}
    >
      {children}
    </CustomAppShell>
  );
};

export default PortalLayout;
