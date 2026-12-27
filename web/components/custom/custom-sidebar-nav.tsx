'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { findActiveHref, getItemHref, getNavGroups } from '@/lib/nav-items';
import type { Role } from '@/lib/navigation';

type CustomSidebarNavProps = {
  roles: Role[];
};

const CustomSidebarNav = ({ roles }: CustomSidebarNavProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { setOpenMobile } = useSidebar();
  const activeHref = findActiveHref(pathname, searchParams.get('view'), roles);
  const handleNavigate = () => setOpenMobile(false);

  return (
    <>
      <SidebarContent className="overflow-x-hidden px-2.5 group-data-[collapsible=icon]:overflow-x-hidden group-data-[collapsible=icon]:overflow-y-auto">
        <nav aria-label="Main" className="flex flex-col gap-6 py-5">
          {getNavGroups(roles).map((group) => (
            <SidebarGroup key={group.label} className="p-0 not-first:before:absolute not-first:before:inset-x-0 not-first:before:top-1 not-first:before:h-px not-first:before:bg-border not-first:before:opacity-0 not-first:before:transition-opacity not-first:before:duration-200 motion-reduce:not-first:before:transition-none group-data-[collapsible=icon]:not-first:before:opacity-100">
              {!group.isLabelHidden && (
                <SidebarGroupLabel className="overflow-hidden px-2.5 whitespace-nowrap transition-opacity duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:mt-0">{group.label}</SidebarGroupLabel>
              )}
              <SidebarMenu aria-label={group.label} className="gap-2">
                {group.items.map((item) => {
                  const href = getItemHref(item);
                  const isActive = href === activeHref;
                  const Icon = item.icon;

                  return (
                    <SidebarMenuItem key={href}>
                      {item.isReady ? (
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          tooltip={item.label}
                          className="relative h-11 gap-3 rounded-lg px-2.5 whitespace-nowrap text-muted-foreground transition-colors duration-150 motion-reduce:transition-none [&_svg]:size-6 group-data-[collapsible=icon]:h-11! group-data-[collapsible=icon]:w-full! group-data-[collapsible=icon]:px-2.5!"
                        >
                          <Link href={href} aria-current={isActive ? 'page' : undefined} onClick={handleNavigate}>
                            <Icon aria-hidden="true" />
                            <span className="shrink-0 transition-opacity duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:opacity-0">{item.label}</span>
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className="absolute top-1/2 left-0.5 size-1.5 -translate-y-1/2 rounded-xs bg-chart-1"
                              />
                            )}
                          </Link>
                        </SidebarMenuButton>
                      ) : (
                        <span
                          title={`${item.label}, not built yet`}
                          className="flex h-11 items-center gap-3 overflow-hidden px-2.5 text-sm whitespace-nowrap text-muted-foreground"
                        >
                          <Icon aria-hidden="true" className="size-6 shrink-0 transition-opacity duration-200 motion-reduce:transition-none group-data-[collapsible=icon]:opacity-50" />
                          <span className="shrink-0 transition-opacity duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:opacity-0">{item.label}</span>
                          <span className="ml-auto shrink-0 text-xs transition-opacity duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:opacity-0">Not built yet</span>
                        </span>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
    </>
  );
};

export default CustomSidebarNav;
