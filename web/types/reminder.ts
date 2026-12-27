import { z } from 'zod';

import { requiredTextSchema } from '@/lib/validation';

export const reminderTimingSchema = z.enum(['7_days_before', '3_days_before', 'on_the_day', '3_days_after']);
export const reminderChannelSchema = z.enum(['in_app', 'text', 'email']);

export const reminderSettingsSchema = z.object({
  is_on: z.boolean(),
  timings: z.array(reminderTimingSchema).min(1, 'Pick at least one day.'),
  channels: z.array(reminderChannelSchema).min(1, 'Pick at least one way to send.'),
  send_at: z
    .string()
    .regex(/^\d{2}:\d{2}$/, 'Enter a time.')
    .refine((value) => value >= '08:00' && value <= '20:00', 'Pick a time from 8 AM to 8 PM.'),
  message: requiredTextSchema('Enter a message.'),
});

export const reminderSampleMemberSchema = z.object({
  first_name: z.string(),
  package_name: z.string(),
  end_date: z.string(),
  days_left: z.number().int(),
});

export const reminderStatsSchema = z.object({
  sent_in_app: z.number().int(),
  sent_texts: z.number().int(),
  sent_emails: z.number().int(),
  failed: z.number().int(),
  failed_reason: z.string(),
  renewed: z.number().int(),
  renewed_of: z.number().int(),
  turned_off: z.number().int(),
});

export type ReminderTiming = z.infer<typeof reminderTimingSchema>;
export type ReminderChannel = z.infer<typeof reminderChannelSchema>;
export type ReminderSettings = z.infer<typeof reminderSettingsSchema>;
export type ReminderSampleMember = z.infer<typeof reminderSampleMemberSchema>;
export type ReminderStats = z.infer<typeof reminderStatsSchema>;
