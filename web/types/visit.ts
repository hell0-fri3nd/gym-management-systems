import { z } from 'zod';

import { contactNumberSchema, requiredTextSchema } from '@/lib/validation';

export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

const dateTimeSchema = z.iso.datetime({ offset: true });

export const visitMethodSchema = z.enum(['app', 'qr_form', 'staff']);

export const visitSchema = z.object({
  id: z.string(),
  date: z.iso.date(),
  checked_in_at: dateTimeSchema,
  checked_out_at: dateTimeSchema.nullable(),
  minutes: z.number().int().nullable(),
  method: visitMethodSchema,
});

export const visitMonthSchema = z.object({
  month: z.iso.date(),
  total: z.number().int(),
  visits: z.array(visitSchema),
});

export const visitSummarySchema = z.object({
  month: z.iso.date(),
  month_count: z.number().int(),
  previous_month: z.iso.date(),
  previous_month_count: z.number().int(),
  year_count: z.number().int(),
  weekly_average: z.number().int(),
  longest_streak_weeks: z.number().int(),
});

export const weekdaySchema = z.enum(WEEKDAYS);

export const peakDaySchema = z.object({
  weekday: weekdaySchema,
  hours: z.array(z.object({ hour: z.number().int(), level: z.number() })),
  busiest_hour: z.number().int(),
  quietest_from: z.number().int(),
  quietest_to: z.number().int(),
});

export const gymBusynessSchema = z.enum(['quiet', 'steady', 'busy']);

export const visitSearchParamsSchema = z.object({
  view: z.enum(['visits', 'peak']).catch('visits'),
  day: weekdaySchema.catch('sat'),
});

export const scanResultSchema = z.discriminatedUnion('outcome', [
  z.object({
    outcome: z.literal('checked_in'),
    date: z.iso.date(),
    checked_in_at: dateTimeSchema,
    membership_name: z.string(),
    membership_ends_on: z.iso.date(),
    days_left: z.number().int(),
    visits_this_month: z.number().int(),
  }),
  z.object({
    outcome: z.literal('checked_out'),
    checked_out_at: dateTimeSchema,
    minutes: z.number().int(),
    visits_this_month: z.number().int(),
  }),
  z.object({
    outcome: z.literal('membership_ended'),
    ended_on: z.iso.date(),
    day_pass_price: z.string(),
  }),
]);

export const attendSampleSchema = z.object({
  date: z.iso.date(),
  full_name: z.string(),
  desk_email: z.string(),
  day_pass_price: z.string(),
  desk_check_in_sent_at: dateTimeSchema,
  checked_in_at: dateTimeSchema,
  desk_check_out_sent_at: dateTimeSchema,
  checked_out_at: dateTimeSchema,
  minutes: z.number().int(),
});

export const attendFormSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter your full email, like name@example.com.')),
  full_name: requiredTextSchema('Enter your full name.'),
  contact_number: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || contactNumberSchema.safeParse(value).success,
      'Enter all 11 digits, like 0917 555 0145, or leave this empty.',
    )
    .transform((value) => (value === '' ? null : contactNumberSchema.parse(value))),
  has_consent: z.literal('on', 'Tick the box to agree before you check in.'),
});

export type Visit = z.infer<typeof visitSchema>;
export type VisitMethod = z.infer<typeof visitMethodSchema>;
export type VisitMonth = z.infer<typeof visitMonthSchema>;
export type VisitSummary = z.infer<typeof visitSummarySchema>;
export type Weekday = z.infer<typeof weekdaySchema>;
export type PeakDay = z.infer<typeof peakDaySchema>;
export type GymBusyness = z.infer<typeof gymBusynessSchema>;
export type ScanResult = z.infer<typeof scanResultSchema>;
export type AttendSample = z.infer<typeof attendSampleSchema>;
