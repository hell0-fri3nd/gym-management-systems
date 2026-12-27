import { Suspense } from 'react';

import CustomTabList from '@/components/custom/custom-tab-list';
import type { Role } from '@/lib/navigation';

type CustomTabBarProps = {
  roles: Role[];
};

const CustomTabBar = ({ roles }: CustomTabBarProps) => (
  <nav aria-label="Tabs" className="sticky bottom-0 z-20 h-16 border-t bg-background md:hidden">
    <Suspense>
      <CustomTabList roles={roles} />
    </Suspense>
  </nav>
);

export default CustomTabBar;
