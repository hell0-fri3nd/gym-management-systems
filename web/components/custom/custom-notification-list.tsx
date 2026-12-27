'use client';

import { useState } from 'react';
import { Bell } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { Notification } from '@/types/notification';

type CustomNotificationListProps = {
  notifications: Notification[];
};

const CustomNotificationList = ({ notifications }: CustomNotificationListProps) => {
  const [isAllRead, setIsAllRead] = useState(false);
  const unreadCount = isAllRead ? 0 : notifications.filter((item) => !item.is_read).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="relative size-12!"
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        >
          <Bell aria-hidden="true" className="size-6" />
          {unreadCount > 0 && (
            <Badge className="absolute top-1.5 right-1.5 h-4 min-w-4 px-1 leading-none tabular-nums ring-2 ring-background">{unreadCount}</Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={16} className="flex w-90 max-w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden p-0">
        <div className="flex min-h-12 items-center justify-between gap-4 border-b px-4">
          <h2 className="text-sm font-semibold">Notifications</h2>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setIsAllRead(true)}>
              Mark all as read
            </Button>
          )}
        </div>
        {notifications.length === 0 ? (
          <CustomEmptyState icon={Bell} title="Nothing new" hint="Reminders show up here." />
        ) : (
          <ul className="max-h-96 divide-y overflow-y-auto">
            {notifications.map((item) => {
              const isUnread = !item.is_read && !isAllRead;

              return (
                <li key={item.id} className={cn('flex gap-3 px-4 py-3', isUnread && 'bg-muted')}>
                  <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', isUnread && 'bg-foreground')}>
                    {isUnread && <span className="sr-only">Unread</span>}
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.body}</p>
                    <p className="text-xs text-muted-foreground">{item.time_label}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="border-t px-4 py-3 text-xs text-muted-foreground">
          Phone alerts only say there is a new reminder. Details show after sign-in.
        </p>
      </PopoverContent>
    </Popover>
  );
};

export default CustomNotificationList;
