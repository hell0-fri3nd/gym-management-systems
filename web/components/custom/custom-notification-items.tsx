import Link from 'next/link';

import { cn } from '@/lib/utils';
import type { BellItem } from '@/types/notification';

type CustomNotificationItemsProps = {
  items: BellItem[];
  onNavigate: () => void;
};

const ROW = 'flex gap-3 px-4 py-3';

const CustomNotificationItems = ({ items, onNavigate }: CustomNotificationItemsProps) => (
  <ul aria-label="Notifications" className="max-h-96 divide-y overflow-y-auto">
    {items.map(({ id, title, body, href, time_label: timeLabel, is_read: isRead }) => {
      const content = (
        <>
          <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', !isRead && 'bg-foreground')}>
            {!isRead && <span className="sr-only">Unread</span>}
          </span>
          <span className="flex min-w-0 flex-col gap-1">
            <span className="text-sm font-medium wrap-anywhere underline-offset-4 group-hover:underline">{title}</span>
            {body && <span className="text-sm wrap-anywhere text-muted-foreground">{body}</span>}
            <span className="text-xs text-muted-foreground">{timeLabel}</span>
          </span>
        </>
      );

      return (
        <li key={id} className={cn(!isRead && 'bg-muted')}>
          {href ? (
            <Link
              href={href}
              onClick={onNavigate}
              className={cn(
                ROW,
                'group outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-muted',
              )}
            >
              {content}
            </Link>
          ) : (
            <div className={ROW}>{content}</div>
          )}
        </li>
      );
    })}
  </ul>
);

export default CustomNotificationItems;
