'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';

import CustomMenuTile from '@/components/custom/custom-menu-tile';
import { Button } from '@/components/ui/button';
import { SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { findActiveHref, getItemHref, getNavGroups } from '@/lib/nav-items';
import type { Role } from '@/lib/navigation';

type CustomMobileMenuProps = {
  roles: Role[];
  onNavigate: () => void;
};

const CustomMobileMenu = ({ roles, onNavigate }: CustomMobileMenuProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeHref = findActiveHref(pathname, searchParams.get('view'), roles);

  return (
    <SheetContent side="bottom" showCloseButton={false} className="gap-0 data-[side=bottom]:h-dvh">
      <div className="flex items-center justify-between border-b px-4 py-2">
        <SheetTitle className="text-lg font-semibold">Menu</SheetTitle>
        <SheetClose asChild>
          <Button variant="secondary" size="icon-lg" aria-label="Close menu" className="size-12!">
            <X aria-hidden="true" className="size-6" />
          </Button>
        </SheetClose>
      </div>
      <SheetDescription className="sr-only">The pages you can open, in groups.</SheetDescription>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4">
        <nav aria-label="Your pages" className="flex flex-col gap-6">
          {getNavGroups(roles).map((group) => (
            <section key={group.label} className="flex flex-col gap-2">
              {!group.isLabelHidden && <h3 className="text-sm font-medium text-muted-foreground">{group.label}</h3>}
              <ul aria-label={group.label} className="grid grid-cols-2 gap-2">
                {group.items.map((item) => (
                  <li key={getItemHref(item)}>
                    <CustomMenuTile
                      item={item}
                      isActive={getItemHref(item) === activeHref}
                      onNavigate={onNavigate}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </div>
    </SheetContent>
  );
};

export default CustomMobileMenu;
