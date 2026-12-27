'use client';

import { useState } from 'react';
import { Bell, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

type CustomRenewalNoticeProps = {
  title: string;
  body: string;
};

const CustomRenewalNotice = ({ title, body }: CustomRenewalNoticeProps) => {
  const [isOpen, setIsOpen] = useState(true);

  if (!isOpen) return null;

  return (
    <section
      aria-label="Renewal notice"
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-2xl border p-4"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-expiring">
        <Bell aria-hidden="true" className="size-4" />
      </span>
      <div className="flex flex-col gap-1 text-sm">
        <p className="font-semibold">{title}</p>
        <p className="text-muted-foreground">{body}</p>
      </div>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon-lg" aria-label="Close renewal notice" onClick={() => setIsOpen(false)}>
            <X aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Close</TooltipContent>
      </Tooltip>
    </section>
  );
};

export default CustomRenewalNotice;
