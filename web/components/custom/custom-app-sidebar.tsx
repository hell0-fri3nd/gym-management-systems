'use client';

import { Suspense } from 'react';
import Link from 'next/link';

import CustomLogoMark from '@/components/custom/custom-logo-mark';
import CustomSidebarNav from '@/components/custom/custom-sidebar-nav';
import { Sidebar, SidebarHeader, useSidebar } from '@/components/ui/sidebar';
import type { Role } from '@/lib/navigation';

type CustomAppSidebarProps = {
  roles: Role[];
};

const CustomAppSidebar = ({ roles }: CustomAppSidebarProps) => {
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-18 shrink-0 justify-center overflow-hidden border-b py-0 pr-0 pl-4.5">
        <Link
          href="/dashboard"
          onClick={() => setOpenMobile(false)}
          className="flex min-h-11 items-center gap-3 text-sm font-semibold whitespace-nowrap"
        >
          <CustomLogoMark className="shrink-0" />
          <span className="transition-opacity duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:opacity-0">Gym Management System</span>
        </Link>
      </SidebarHeader>
      <Suspense>
        <CustomSidebarNav roles={roles} />
      </Suspense>
    </Sidebar>
  );
};

export default CustomAppSidebar;
