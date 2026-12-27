import { z } from 'zod';

import { createPageSchema } from '../support/contract';

const settingsFields = {
  is_enabled: z.boolean(),
  is_7_days_before_enabled: z.boolean(),
  is_3_days_before_enabled: z.boolean(),
  is_end_day_enabled: z.boolean(),
  is_3_days_after_enabled: z.boolean(),
  is_app_enabled: z.boolean(),
  is_text_enabled: z.boolean(),
  is_email_enabled: z.boolean(),
  send_time: z.iso.time(),
  message: z.string().min(1),
};

export const CHANNELS = ['app', 'push', 'text', 'email'] as const;

export const settingsSchema = z.object(settingsFields);

export const settingsAnswerSchema = z.strictObject({
  ...settingsFields,
  channels_this_month: z.array(
    z.strictObject({
      channel: z.enum(CHANNELS),
      sent: z.number().int().min(0),
      failed: z.number().int().min(0),
    }),
  ),
  failure_reasons_this_month: z.array(
    z.strictObject({ reason: z.string().min(1), count: z.number().int().positive() }),
  ),
});

export const sampleSchema = z.strictObject({
  message: z.string().min(1),
  is_sent: z.boolean(),
  failure_reason: z.string().nullable(),
});

const notificationSchema = z.strictObject({
  id: z.uuid(),
  kind: z.string().min(1),
  title: z.string().min(1),
  body: z.string(),
  created_at: z.iso.datetime(),
  read_at: z.iso.datetime().nullable(),
});

export const bellSchema = createPageSchema(notificationSchema).extend({
  unread_count: z.number().int().min(0),
  renewal_notice: z
    .strictObject({
      notification_id: z.uuid(),
      package_name: z.string().min(1),
      ends_on: z.iso.date(),
      state: z.enum(['active', 'expiring', 'expired']),
    })
    .nullable(),
});

export const markedSchema = z.strictObject({ marked_count: z.number().int().min(0) });

export const phoneSchema = z.strictObject({ id: z.uuid(), created_at: z.iso.datetime() });

export const reminderSchema = z.strictObject({
  deliveries: z.array(
    z.strictObject({
      channel: z.enum(CHANNELS),
      is_sent: z.boolean(),
      failure_reason: z.string().nullable(),
    }),
  ),
});

export const personSchema = z.object({ id: z.uuid(), name: z.string().min(1) });

export type Notification = z.infer<typeof notificationSchema>;
export type ReminderSettings = z.infer<typeof settingsSchema>;
