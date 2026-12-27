import { z } from 'zod';

import type { Role } from '@/lib/navigation';

export const notificationSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  time_label: z.string(),
  is_read: z.boolean(),
});

export type Notification = z.infer<typeof notificationSchema>;

export type RoleNotifications = {
  role: Role;
  items: Notification[];
};
