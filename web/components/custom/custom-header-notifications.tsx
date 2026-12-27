'use client';

import { useSearchParams } from 'next/navigation';

import CustomNotificationList from '@/components/custom/custom-notification-list';
import { getDashboardView } from '@/lib/navigation';
import type { RoleNotifications } from '@/types/notification';

type CustomHeaderNotificationsProps = {
  notifications: RoleNotifications[];
};

const CustomHeaderNotifications = ({ notifications }: CustomHeaderNotificationsProps) => {
  const roles = notifications.map(({ role }) => role);
  const view = getDashboardView(useSearchParams().get('view'), roles);
  const items = notifications.find(({ role }) => role === view)?.items ?? [];

  return <CustomNotificationList key={view} notifications={items} />;
};

export default CustomHeaderNotifications;
