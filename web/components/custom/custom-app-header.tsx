import { Suspense } from 'react';
import Link from 'next/link';

import CustomHeaderNotifications from '@/components/custom/custom-header-notifications';
import CustomLogoMark from '@/components/custom/custom-logo-mark';
import CustomSidebarToggle from '@/components/custom/custom-sidebar-toggle';
import CustomUserMenu from '@/components/custom/custom-user-menu';
import type { Role } from '@/lib/navigation';
import type { RoleNotifications } from '@/types/notification';

type CustomAppHeaderProps = {
  name: string;
  roles: Role[];
  notifications: RoleNotifications[];
};

const CustomAppHeader = ({ name, roles, notifications }: CustomAppHeaderProps) => (
  <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b bg-background px-4 md:h-18 md:px-8">
    <CustomSidebarToggle />
    <Link href="/dashboard" className="flex min-h-11 min-w-0 items-center gap-2 text-sm font-semibold md:hidden">
      <CustomLogoMark className="shrink-0" />
      <span className="truncate">Gym Management System</span>
    </Link>
    <div className="-mr-1 flex shrink-0 items-center gap-1 md:gap-2">
      <Suspense fallback={<span className="size-12" />}>
        <CustomHeaderNotifications notifications={notifications} />
      </Suspense>
      <CustomUserMenu name={name} roles={roles} />
    </div>
  </header>
);

export default CustomAppHeader;
