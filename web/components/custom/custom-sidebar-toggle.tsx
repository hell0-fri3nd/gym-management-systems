'use client';

import { PanelLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useSidebar } from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const CustomSidebarToggle = () => {
  const { open, toggleSidebar } = useSidebar();
  const label = open ? 'Collapse menu' : 'Expand menu';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={label}
          aria-expanded={open}
          onClick={toggleSidebar}
          className="-ml-3 hidden size-12! aria-expanded:bg-transparent aria-expanded:hover:bg-muted md:inline-flex"
        >
          <PanelLeft aria-hidden="true" className="size-6" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
};

export default CustomSidebarToggle;
