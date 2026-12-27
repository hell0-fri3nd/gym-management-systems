import { z } from 'zod';

import { requiredTextSchema } from '@/lib/validation';

export const REMINDER_PLACEHOLDERS = ['[first name]', '[package]', '[end date]'] as const;

const MAX_MESSAGE_LENGTH = 640;

const findUnknownPlaceholders = (message: string) => {
  const known = new Set<string>(REMINDER_PLACEHOLDERS);

  return (message.match(/\[[^\]]*\]/g) ?? []).filter((placeholder) => !known.has(placeholder));
};

const reminderValuesSchema = z.object({
  is_enabled: z.boolean(),
  is_7_days_before_enabled: z.boolean(),
  is_3_days_before_enabled: z.boolean(),
  is_end_day_enabled: z.boolean(),
  is_3_days_after_enabled: z.boolean(),
  is_app_enabled: z.boolean(),
  is_text_enabled: z.boolean(),
  is_email_enabled: z.boolean(),
  send_time: z.string(),
  message: z.string(),
});

export const reminderSettingsFormSchema = reminderValuesSchema
  .extend({
    send_time: z
      .string()
      .regex(/^\d{2}:\d{2}$/, 'Enter a time.')
      .refine((value) => value >= '08:00' && value <= '20:00', 'Pick a time from 8 AM to 8 PM.'),
    message: requiredTextSchema('Enter a message.')
      .max(MAX_MESSAGE_LENGTH, `Use ${MAX_MESSAGE_LENGTH} characters or fewer.`)
      .refine((message) => findUnknownPlaceholders(message).length === 0, {
        error: `Only ${REMINDER_PLACEHOLDERS.join(', ')} can be filled in.`,
      }),
  })
  .refine(
    (values) =>
      !values.is_enabled ||
      values.is_7_days_before_enabled ||
      values.is_3_days_before_enabled ||
      values.is_end_day_enabled ||
      values.is_3_days_after_enabled,
    { path: ['timings'], error: 'Pick at least one day.' },
  )
  .refine(
    (values) => !values.is_enabled || values.is_app_enabled || values.is_text_enabled || values.is_email_enabled,
    { path: ['channels'], error: 'Pick at least one way to send.' },
  );

export const reminderChannelSchema = z.enum(['app', 'push', 'text', 'email']);

export const reminderSettingsResponseSchema = reminderValuesSchema.extend({
  send_time: z.iso.time().transform((time) => time.slice(0, 5)),
  channels_this_month: z.array(
    z.object({ channel: reminderChannelSchema, sent: z.number().int(), failed: z.number().int() }),
  ),
  failure_reasons_this_month: z.array(z.object({ reason: z.string(), count: z.number().int() })),
});

export const reminderTestSchema = z.object({
  message: z.string(),
  is_sent: z.boolean(),
  failure_reason: z.string().nullable(),
});

export type ReminderSettings = z.infer<typeof reminderValuesSchema>;
export type ReminderSettingsResponse = z.infer<typeof reminderSettingsResponseSchema>;
export type ReminderStats = Pick<ReminderSettingsResponse, 'channels_this_month' | 'failure_reasons_this_month'>;
export type ReminderTest = z.infer<typeof reminderTestSchema>;
export type ReminderTestResult = Pick<ReminderTest, 'is_sent' | 'failure_reason'>;

export type ReminderSample = {
  first_name: string;
  package_name: string;
  ends_on: string;
};
