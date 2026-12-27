import 'server-only';

import { cache } from 'react';
import { z } from 'zod';

import { apiFetch } from '@/data/api-client';
import { toQueryString } from '@/lib/query';
import {
  type NotificationPage,
  notificationPageSchema,
  type NotificationsMarked,
  notificationsMarkedSchema,
} from '@/types/notification';

const BELL_SIZE = 50;

export const notificationData = {
  get: cache(
    (): Promise<NotificationPage> =>
      apiFetch(`/notifications${toQueryString({ size: BELL_SIZE })}`, { schema: notificationPageSchema }),
  ),

  markAllRead: (): Promise<NotificationsMarked> =>
    apiFetch('/notifications/read', { method: 'POST', schema: notificationsMarkedSchema }),

  dismiss: (notificationId: string): Promise<undefined> =>
    apiFetch(`/notifications/${notificationId}/dismiss`, { method: 'POST', schema: z.undefined() }),
};
