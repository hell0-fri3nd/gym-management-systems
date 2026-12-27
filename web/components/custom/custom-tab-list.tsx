'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';

import CustomMobileMenu from '@/components/custom/custom-mobile-menu';
import { Sheet, SheetTrigger } from '@/components/ui/sheet';
import { findActiveTab, getTabItems, hasMenuTab } from '@/lib/nav-items';
import type { Role } from '@/lib/navigation';
import { cn } from '@/lib/utils';

type CustomTabListProps = {
  roles: Role[];
};

const getTabClass = (isActive: boolean) =>
  cn(
    'flex h-full w-full flex-col items-center justify-center gap-1 border-t-3 border-transparent text-xs font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-muted',
    isActive && 'border-chart-1 text-foreground',
  );

const CustomTabList = ({ roles }: CustomTabListProps) => {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const items = getTabItems(roles);
  const activeTab = findActiveTab(pathname, items);

  return (
    <ul className="flex h-full">
      {items.map((item) => {
        const isActive = item === activeTab;
        const Icon = item.icon;

        return (
          <li key={item.path} className="min-w-0 flex-1">
            <Link href={item.path} aria-current={isActive ? 'page' : undefined} className={getTabClass(isActive)}>
              <Icon aria-hidden="true" className="size-6" />
              {item.label}
            </Link>
          </li>
        );
      })}
      {hasMenuTab(roles) && (
        <li className="min-w-0 flex-1">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger className={getTabClass(!activeTab)}>
              <Menu aria-hidden="true" className="size-6" />
              Menu
            </SheetTrigger>
            <CustomMobileMenu roles={roles} onNavigate={() => setIsMenuOpen(false)} />
          </Sheet>
        </li>
      )}
    </ul>
  );
};

export default CustomTabList;
