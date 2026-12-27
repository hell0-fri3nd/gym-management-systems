'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Bell as BellIcon, TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';

import { markNotificationsRead } from '@/actions/notification';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomNotificationItems from '@/components/custom/custom-notification-items';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { Bell } from '@/types/notification';

type CustomNotificationListProps = {
  bell: Bell | null;
};

const MAX_BADGE = 99;

const CustomNotificationList = ({ bell }: CustomNotificationListProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { items, total, unread_count: unreadCount } = bell ?? { items: [], total: 0, unread_count: 0 };

  const handleMarkRead = () =>
    startTransition(async () => {
      const failure = await markNotificationsRead();

      if (failure) {
        toast.error("Couldn't mark them as read", { description: failure.error, duration: Infinity });
      }
    });

  const handleRetry = () => startTransition(() => router.refresh());

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="relative size-12!"
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        >
          <BellIcon aria-hidden="true" className="size-6" />
          {unreadCount > 0 && (
            <Badge className="absolute top-1.5 right-1.5 h-4 min-w-4 bg-chart-1 px-1 leading-none text-foreground dark:text-background tabular-nums ring-2 ring-background">
              {unreadCount > MAX_BADGE ? `${MAX_BADGE}+` : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={16} className="flex w-90 max-w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden p-0">
        <div className="flex min-h-12 items-center justify-between gap-4 border-b px-4">
          <h2 className="text-sm font-semibold">Notifications</h2>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="text-muted-foreground" disabled={isPending} onClick={handleMarkRead}>
              {isPending ? 'Saving…' : 'Mark all as read'}
            </Button>
          )}
        </div>
        {!bell && (
          <CustomEmptyState
            icon={TriangleAlert}
            title="Couldn't load notifications"
            hint="Wait a moment, then try again."
            action={
              <Button size="sm" disabled={isPending} onClick={handleRetry}>
                {isPending ? 'Loading…' : 'Try again'}
              </Button>
            }
          />
        )}
        {bell && items.length === 0 && (
          <CustomEmptyState icon={BellIcon} title="Nothing new" hint="Reminders show up here." />
        )}
        {items.length > 0 && <CustomNotificationItems items={items} onNavigate={() => setIsOpen(false)} />}
        <p className="border-t px-4 py-3 text-xs text-muted-foreground">
          {total > items.length && `Showing the latest ${items.length} of ${total}. `}
          Phone alerts only say there is a new reminder. Details show after sign-in.
        </p>
      </PopoverContent>
    </Popover>
  );
};

export default CustomNotificationList;
