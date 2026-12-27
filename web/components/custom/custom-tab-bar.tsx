import { Suspense } from 'react';

import CustomTabList from '@/components/custom/custom-tab-list';

const CustomTabBar = () => (
  <nav aria-label="Tabs" className="sticky bottom-0 z-20 h-16 border-t bg-background md:hidden">
    <Suspense>
      <CustomTabList />
    </Suspense>
  </nav>
);

export default CustomTabBar;
