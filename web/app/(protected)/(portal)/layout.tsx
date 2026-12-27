import type { ReactNode } from 'react';

import CustomAppHeader from '@/components/custom/custom-app-header';
import CustomAppShell from '@/components/custom/custom-app-shell';
import CustomSiteFooter from '@/components/custom/custom-site-footer';
import { notificationData } from '@/data/notification';

type PortalLayoutProps = {
  children: ReactNode;
};

const PortalLayout = async ({ children }: PortalLayoutProps) => {
  const [admin, staff, coach, member] = await Promise.all([
    notificationData.list('admin'),
    notificationData.list('staff'),
    notificationData.list('coach'),
    notificationData.list('member'),
  ]);

  return (
    <CustomAppShell
      header={<CustomAppHeader notifications={{ admin, staff, coach, member }} />}
      footer={<CustomSiteFooter />}
    >
      {children}
    </CustomAppShell>
  );
};

export default PortalLayout;
