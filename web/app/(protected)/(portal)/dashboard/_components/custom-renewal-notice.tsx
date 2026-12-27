'use client';

import { useTransition } from 'react';
import { Bell, X } from 'lucide-react';
import { toast } from 'sonner';

import { dismissNotification } from '@/actions/notification';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

type CustomRenewalNoticeProps = {
  notificationId: string;
  title: string;
  body: string;
};

const CustomRenewalNotice = ({ notificationId, title, body }: CustomRenewalNoticeProps) => {
  const [isClosing, startClosing] = useTransition();

  const handleClose = () =>
    startClosing(async () => {
      const failure = await dismissNotification(notificationId);

      if (failure) toast.error('Notice not closed', { description: failure.error, duration: Infinity });
    });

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
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Close renewal notice"
            disabled={isClosing}
            onClick={handleClose}
          >
            <X aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Close</TooltipContent>
      </Tooltip>
    </section>
  );
};

export default CustomRenewalNotice;
