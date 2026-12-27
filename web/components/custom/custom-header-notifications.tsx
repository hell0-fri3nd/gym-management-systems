import CustomNotificationList from '@/components/custom/custom-notification-list';
import { notificationData } from '@/data/notification';
import { formatGymTime, getGymToday, toGymDate } from '@/lib/clock';
import { ApiError } from '@/lib/errors';
import { addDays, formatShortDate } from '@/lib/format';
import type { Bell, NotificationPage } from '@/types/notification';

const NOTIFICATION_PATHS = new Map([
  ['session_cancelled', '/coaching?tab=sessions'],
  ['session_reminder', '/coaching?tab=sessions'],
  ['renewal_reminder', '/dashboard'],
]);

const formatTimeLabel = (createdAt: string, today: string) => {
  const date = toGymDate(createdAt);

  if (date === today) return `Today, ${formatGymTime(createdAt)}`;
  if (date === addDays(today, -1)) return `Yesterday, ${formatGymTime(createdAt)}`;

  return formatShortDate(date);
};

const toBell = ({ items, total, unread_count }: NotificationPage, today: string): Bell => ({
  items: items.map(({ id, kind, title, body, created_at, read_at }) => ({
    id,
    title,
    body,
    href: NOTIFICATION_PATHS.get(kind) ?? null,
    time_label: formatTimeLabel(created_at, today),
    is_read: read_at !== null,
  })),
  total,
  unread_count,
});

const readPage = async () => {
  try {
    return await notificationData.get();
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
};

const CustomHeaderNotifications = async () => {
  const page = await readPage();

  return <CustomNotificationList bell={page && toBell(page, getGymToday())} />;
};

export default CustomHeaderNotifications;
