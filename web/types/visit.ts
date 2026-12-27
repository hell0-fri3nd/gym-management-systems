import { z } from 'zod';

import { emailSchema, optionalContactNumberSchema, requiredTextSchema } from '@/lib/validation';
import { createPageSchema } from '@/types/page';

const dateTimeSchema = z.iso.datetime({ offset: true });

export const visitStateSchema = z.enum([
  'waiting',
  'checked_in',
  'waiting_to_leave',
  'checked_out',
  'closed',
  'undone',
]);

export const visitMethodSchema = z.enum(['app', 'qr_form', 'staff']);

export const visitSchema = z.object({
  id: z.uuid(),
  state: visitStateSchema,
  method: visitMethodSchema,
  requested_at: dateTimeSchema,
  checked_in_at: dateTimeSchema.nullable(),
  checked_out_at: dateTimeSchema.nullable(),
});

export const visitPageSchema = createPageSchema(visitSchema);

export const visitSummarySchema = z.object({
  month_count: z.number().int(),
  previous_month_count: z.number().int(),
  year_count: z.number().int(),
  longest_weekly_streak: z.number().int(),
});

export const visitSearchParamsSchema = z.object({
  view: z.enum(['visits', 'peak']).catch('visits'),
  day: z.coerce.number().int().min(1).max(7).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

export const FIRST_ATTENDANCE_DAY = '2000-01-01';
export const LAST_ATTENDANCE_DAY = '2099-12-31';

const attendanceDaySchema = z.iso
  .date()
  .refine((day) => day >= FIRST_ATTENDANCE_DAY && day <= LAST_ATTENDANCE_DAY)
  .catch('');

export const attendanceFiltersSchema = z.object({
  from: attendanceDaySchema,
  to: attendanceDaySchema,
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

export const attendVisitSchema = z.object({
  state: visitStateSchema,
  name: z.string(),
  requested_at: dateTimeSchema,
  leave_requested_at: dateTimeSchema.nullable(),
  checked_in_at: dateTimeSchema.nullable(),
  checked_out_at: dateTimeSchema.nullable(),
});

export const attendVisitCreatedSchema = attendVisitSchema.extend({ visit_code: z.string().min(1) });

const qrCodeSchema = z.string().max(64);

export const attendParamsSchema = z.object({ qr: qrCodeSchema.optional().catch(undefined) });

export const attendFormSchema = z.object({
  email: emailSchema('Enter your full email, like name@example.com.').pipe(
    z.string().max(320, 'This email is too long.'),
  ),
  name: requiredTextSchema('Enter your full name.').max(200, 'Use at most 200 characters.'),
  contact_number: optionalContactNumberSchema,
  has_consented: z.literal('on', 'Tick the box to agree before you check in.').transform(() => true),
  qr_code: qrCodeSchema.optional(),
});

export type Visit = z.infer<typeof visitSchema>;
export type VisitPage = z.infer<typeof visitPageSchema>;
export type VisitMethod = z.infer<typeof visitMethodSchema>;
export type VisitSummary = z.infer<typeof visitSummarySchema>;
export type AttendanceFilters = z.infer<typeof attendanceFiltersSchema>;
export type AttendVisit = z.infer<typeof attendVisitSchema>;
export type AttendVisitCreated = z.infer<typeof attendVisitCreatedSchema>;
export type AttendForm = z.infer<typeof attendFormSchema>;
