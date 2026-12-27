import { z } from 'zod';

import { createPageSchema } from '@/types/page';

export const notificationSchema = z.object({
  id: z.uuid(),
  kind: z.string(),
  title: z.string(),
  body: z.string(),
  created_at: z.iso.datetime({ offset: true }),
  read_at: z.iso.datetime({ offset: true }).nullable(),
});

export const renewalNoticeSchema = z.object({
  notification_id: z.uuid(),
  package_name: z.string(),
  ends_on: z.iso.date(),
  state: z.string(),
});

export const notificationPageSchema = createPageSchema(notificationSchema).extend({
  unread_count: z.number().int(),
  renewal_notice: renewalNoticeSchema.nullable(),
});

export const notificationsMarkedSchema = z.object({
  marked_count: z.number().int(),
});

export const notificationIdSchema = z.uuid();

export type Notification = z.infer<typeof notificationSchema>;
export type RenewalNotice = z.infer<typeof renewalNoticeSchema>;
export type NotificationPage = z.infer<typeof notificationPageSchema>;
export type NotificationsMarked = z.infer<typeof notificationsMarkedSchema>;

export type BellItem = Pick<Notification, 'id' | 'title' | 'body'> & {
  href: string | null;
  time_label: string;
  is_read: boolean;
};

export type Bell = {
  items: BellItem[];
  total: number;
  unread_count: number;
};
