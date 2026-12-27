'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, LogOut } from 'lucide-react';

import CustomInitials from '@/components/custom/custom-initials';
import CustomThemeSwitch from '@/components/custom/custom-theme-switch';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SAMPLE_USERS } from '@/lib/navigation';

const CustomUserMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const user = SAMPLE_USERS.staff;
  const handleNavigate = () => setIsOpen(false);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon-lg" aria-label={`Your menu, ${user.name}`} className="size-12! rounded-full hover:bg-transparent hover:opacity-80 aria-expanded:bg-transparent dark:hover:bg-transparent">
          <CustomInitials name={user.name} size="lg" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={16}
        className="flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-0 divide-y p-0"
      >
        <div className="p-2">
          <Link
            href="/account"
            onClick={handleNavigate}
            className="flex min-h-14 items-center gap-3 rounded-lg px-3 py-2 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:bg-muted"
          >
            <CustomInitials name={user.name} size="lg" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-sm font-semibold">{user.name}</span>
              <span className="text-xs text-muted-foreground">{user.label}</span>
            </span>
            <span className="sr-only">Your account</span>
            <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
          </Link>
        </div>
        <div className="flex flex-col gap-2 px-5 py-4">
          <p aria-hidden="true" className="text-xs text-muted-foreground">
            Theme
          </p>
          <CustomThemeSwitch hasLabels />
        </div>
        <div className="flex flex-col p-2">
          <Button asChild variant="ghost" size="sm" className="justify-start gap-3">
            <Link href="/sign-in" onClick={handleNavigate}>
              <LogOut aria-hidden="true" />
              Sign out
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default CustomUserMenu;
