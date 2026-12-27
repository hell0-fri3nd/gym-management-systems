import { z } from 'zod';

import { createPageSchema } from '@/types/page';

const timestampSchema = z.iso.datetime({ offset: true });
const formTimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a time.');
const clockTimeSchema = z.string().transform((time) => time.slice(0, 5)).pipe(formTimeSchema);
const weekdaySchema = z.number().int().min(1).max(7);

export const sessionStatusSchema = z.enum(['scheduled', 'done', 'missed', 'cancelled']);
export const sessionIdSchema = z.uuid();
export const calendarDaySchema = z.iso.date().refine((date) => date >= '2000-01-10' && date <= '2099-12-01');

export const coachSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  specialty: z.string().nullable(),
});

export const coachPageSchema = createPageSchema(coachSchema);

export const slotSchema = z.object({
  starts_at: timestampSchema,
  ends_at: timestampSchema,
  is_taken: z.boolean(),
});

export const slotListSchema = z.array(slotSchema);

export const availableTimeSchema = z.object({
  weekday: weekdaySchema.nullable(),
  available_date: z.iso.date().nullable(),
  start_time: clockTimeSchema,
  end_time: clockTimeSchema,
  session_minutes: z.number().int().positive(),
});

export const availabilitySchema = z.object({ availabilities: z.array(availableTimeSchema) });

export const coachClientSchema = z.object({
  member_user_id: z.uuid(),
  name: z.string(),
  membership_status: z.enum(['active', 'expiring', 'expired']).nullable(),
  sessions_left: z.number().int().nonnegative(),
  coaching_pack_id: z.uuid().nullable(),
});

export const coachClientPageSchema = createPageSchema(coachClientSchema);

export const coachingSessionSchema = z.object({
  id: z.uuid(),
  coaching_pack_id: z.uuid(),
  coach_user_id: z.uuid(),
  coach_name: z.string().nullable(),
  member_user_id: z.uuid().nullable(),
  member_name: z.string().nullable(),
  starts_at: timestampSchema,
  ends_at: timestampSchema,
  type: z.string(),
  status: sessionStatusSchema,
  is_returned: z.boolean().nullable(),
  created_at: timestampSchema,
});

export const coachingSessionPageSchema = createPageSchema(coachingSessionSchema);

export const coachingPackSchema = z.object({
  id: z.uuid(),
  coach_user_id: z.uuid(),
  coach_name: z.string().nullable(),
  session_count: z.number().int().positive(),
  sessions_left: z.number().int().nonnegative(),
  is_cancelled: z.boolean(),
});

export const coachingPackPageSchema = createPageSchema(coachingPackSchema);

export const reservationSchema = z.object({
  coaching_pack_id: z.uuid('Choose a client.'),
  coach_user_id: z.uuid(),
  starts_at: timestampSchema,
  type: z.string().trim().min(1, 'Enter the kind of session.').max(50, 'Use 50 characters or fewer.'),
});

export const availabilityFormSchema = z
  .object({
    weekdays: z.array(weekdaySchema).min(1, 'Choose at least one day.'),
    start_time: formTimeSchema,
    end_time: formTimeSchema,
    session_minutes: z.coerce.number().int().min(15).max(240),
    is_weekly: z.boolean(),
    week_start: calendarDaySchema,
  })
  .refine((form) => form.end_time > form.start_time, {
    path: ['end_time'],
    message: 'Choose a time later than From.',
  });

export type SessionStatus = z.infer<typeof sessionStatusSchema>;
export type Coach = z.infer<typeof coachSchema>;
export type Slot = z.infer<typeof slotSchema>;
export type AvailableTime = z.infer<typeof availableTimeSchema>;
export type CoachClient = z.infer<typeof coachClientSchema>;
export type CoachClientPage = z.infer<typeof coachClientPageSchema>;
export type CoachingSession = z.infer<typeof coachingSessionSchema>;
export type CoachingSessionPage = z.infer<typeof coachingSessionPageSchema>;
export type CoachingPack = z.infer<typeof coachingPackSchema>;
export type Reservation = z.infer<typeof reservationSchema>;
export type AvailabilityForm = z.infer<typeof availabilityFormSchema>;
