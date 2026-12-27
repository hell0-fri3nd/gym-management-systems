'use client';

import type { ReactNode } from 'react';

import CustomAppSidebar from '@/components/custom/custom-app-sidebar';
import CustomTabBar from '@/components/custom/custom-tab-bar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import type { Role } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/stores/ui';

const SIDEBAR_MOTION =
  '[&_[data-slot=sidebar-gap]]:duration-240 [&_[data-slot=sidebar-gap]]:ease-in-out [&_[data-slot=sidebar-gap]]:motion-reduce:transition-none [&_[data-slot=sidebar-container]]:duration-240 [&_[data-slot=sidebar-container]]:ease-in-out [&_[data-slot=sidebar-container]]:motion-reduce:transition-none';

const SIDEBAR_STILL =
  '[&_[data-slot=sidebar-gap]]:transition-none [&_[data-slot=sidebar-container]]:transition-none';

type CustomAppShellProps = {
  roles: Role[];
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
};

const CustomAppShell = ({ roles, children, header, footer }: CustomAppShellProps) => {
  const isSidebarOpen = useUiStore((state) => state.isSidebarOpen);
  const hasToggledSidebar = useUiStore((state) => state.hasToggledSidebar);
  const setSidebarOpen = useUiStore((state) => state.setSidebarOpen);

  return (
    <SidebarProvider
      open={isSidebarOpen}
      onOpenChange={setSidebarOpen}
      className={cn(
        '[--sidebar-width-icon:calc(4rem+1px)]! [--sidebar-width:17rem]!',
        hasToggledSidebar ? SIDEBAR_MOTION : SIDEBAR_STILL,
      )}
    >
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-primary focus:px-4 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <CustomAppSidebar roles={roles} />
      <SidebarInset className="min-w-0">
        {header}
        <div
          id="content"
          tabIndex={-1}
          className="flex w-full min-w-0 flex-1 flex-col gap-8 px-4 py-6 outline-none md:px-8 md:py-8"
        >
          {children}
        </div>
        {footer}
        <CustomTabBar roles={roles} />
      </SidebarInset>
    </SidebarProvider>
  );
};

export default CustomAppShell;
