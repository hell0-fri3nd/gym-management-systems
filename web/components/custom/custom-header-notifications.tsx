'use client';

import { useSearchParams } from 'next/navigation';

import CustomNotificationList from '@/components/custom/custom-notification-list';
import { getDashboardView, type Role } from '@/lib/navigation';
import type { Notification } from '@/types/notification';

type CustomHeaderNotificationsProps = {
  notifications: Record<Role, Notification[]>;
};

const CustomHeaderNotifications = ({ notifications }: CustomHeaderNotificationsProps) => {
  const view = getDashboardView(useSearchParams().get('view'));

  return <CustomNotificationList key={view} notifications={notifications[view]} />;
};

export default CustomHeaderNotifications;
