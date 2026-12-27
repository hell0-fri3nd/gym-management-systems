import { z } from 'zod';

const momentSchema = z.iso.datetime();

const stateSchema = z.enum(['waiting', 'checked_in', 'waiting_to_leave', 'checked_out', 'closed', 'undone']);

const personSchema = z.strictObject({
  type: z.enum(['member', 'guest']),
  id: z.uuid(),
  name: z.string(),
});

export const visitSchema = z.strictObject({
  id: z.uuid(),
  state: stateSchema,
  method: z.enum(['app', 'qr_form', 'staff']),
  name: z.string(),
  requested_at: momentSchema,
  checked_in_at: momentSchema.nullable(),
  checked_out_at: momentSchema.nullable(),
  email: z.string().nullable(),
  contact_number: z.string().nullable(),
  leave_requested_at: momentSchema.nullable(),
  person: personSchema.nullable(),
  email_owner: personSchema.nullable(),
  number_owner: personSchema.nullable(),
  membership: z
    .strictObject({ state: z.enum(['active', 'expiring', 'expired']), ends_on: z.iso.date() })
    .nullable(),
  payment_id: z.uuid().nullable(),
  handled_by: z.strictObject({ id: z.uuid(), name: z.string() }).nullable(),
  warning: z.strictObject({ code: z.literal('repeat_check_in'), checked_in_at: momentSchema }).nullable(),
});

export const ownVisitSchema = visitSchema.extend({
  email: z.null(),
  contact_number: z.null(),
  leave_requested_at: z.null(),
  person: z.null(),
  email_owner: z.null(),
  number_owner: z.null(),
  membership: z.null(),
  payment_id: z.null(),
  handled_by: z.null(),
  warning: z.null(),
});

export const summarySchema = z.strictObject({
  month_count: z.number().int().min(0),
  previous_month_count: z.number().int().min(0),
  year_count: z.number().int().min(0),
  longest_weekly_streak: z.number().int().min(0),
});

export const phoneVisitSchema = z.strictObject({
  state: stateSchema,
  name: z.string(),
  requested_at: momentSchema,
  leave_requested_at: momentSchema.nullable(),
  checked_in_at: momentSchema.nullable(),
  checked_out_at: momentSchema.nullable(),
});

export const sentFormSchema = phoneVisitSchema.extend({ visit_code: z.string().min(43) });

const hoursFields = {
  opening_time: z.iso.time().nullable(),
  closing_time: z.iso.time().nullable(),
};

export const openingHoursSchema = z.strictObject({
  week: z.array(z.strictObject({ weekday: z.number().int().min(1).max(7), ...hoursFields })),
  holidays: z.array(z.strictObject({ holiday_date: z.iso.date(), ...hoursFields })),
});

const hourLevelSchema = z.strictObject({
  hour: z.number().int().min(0).max(23),
  level: z.number().int().min(0).max(10),
});

export const gymStatusSchema = z.strictObject({
  is_open: z.boolean(),
  ...hoursFields,
  busyness: z.enum(['quiet', 'moderate', 'busy']).nullable(),
  peak_hours: z.array(
    z.strictObject({
      weekday: z.number().int(),
      busiest_hour: z.number().int().min(0).max(23).nullable(),
      quietest_hour: z.number().int().min(0).max(23).nullable(),
      hours: z.array(hourLevelSchema),
    }),
  ),
  last_24_hours: z.array(hourLevelSchema).length(24),
});

export type Visit = z.infer<typeof visitSchema>;
export type OpeningHours = z.infer<typeof openingHoursSchema>;
