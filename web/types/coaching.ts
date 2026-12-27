import { z } from 'zod';

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a time.');

export const sessionStatusSchema = z.enum(['scheduled', 'done', 'missed', 'cancelled']);

export const coachSchema = z.object({
  id: z.string(),
  name: z.string(),
  specialty: z.string(),
  session_type: z.string(),
});

export const availabilitySchema = z.object({
  id: z.string(),
  weekday: z.number().int().min(1).max(7).nullable(),
  available_date: z.iso.date().nullable(),
  start_time: timeSchema,
  end_time: timeSchema,
  session_minutes: z.number().int().positive(),
});

export const timeSlotSchema = z.object({
  date: z.iso.date(),
  start_time: timeSchema,
  minutes: z.number().int().positive(),
});

export const coachSessionSchema = timeSlotSchema.extend({
  id: z.string(),
  client_id: z.string(),
  session_type: z.string(),
  status: sessionStatusSchema,
  booked_on: z.iso.date(),
});

export const coachClientSchema = z.object({
  id: z.string(),
  name: z.string(),
  sessions_left: z.number().int().nonnegative(),
  session_count: z.number().int().positive(),
  package_name: z.string(),
  membership_ends_on: z.iso.date(),
});

export const coachScheduleSchema = z.object({
  availabilities: z.array(availabilitySchema),
  sessions: z.array(coachSessionSchema),
  clients: z.array(coachClientSchema),
});

export const memberSessionSchema = timeSlotSchema.extend({
  id: z.string(),
  coach_id: z.string(),
  session_type: z.string(),
  status: sessionStatusSchema,
  is_returned: z.boolean().nullable(),
});

export const bookableCoachSchema = coachSchema.extend({
  availabilities: z.array(availabilitySchema),
  taken: z.array(timeSlotSchema),
});

export const memberCoachingSchema = z.object({
  pack: z.object({
    coach_id: z.string(),
    sessions_left: z.number().int().nonnegative(),
    session_count: z.number().int().positive(),
  }),
  coaches: z.array(bookableCoachSchema),
  sessions: z.array(memberSessionSchema),
});

export const availabilityFormSchema = z
  .object({
    weekdays: z.array(z.number().int().min(1).max(7)).min(1, 'Choose at least one day.'),
    start_time: timeSchema,
    end_time: timeSchema,
    session_minutes: z.coerce.number().int().positive(),
    is_weekly: z.boolean(),
  })
  .refine((form) => form.end_time > form.start_time, {
    path: ['end_time'],
    message: 'Choose a time later than From.',
  });

export type SessionStatus = z.infer<typeof sessionStatusSchema>;
export type Availability = z.infer<typeof availabilitySchema>;
export type TimeSlot = z.infer<typeof timeSlotSchema>;
export type CoachSession = z.infer<typeof coachSessionSchema>;
export type CoachClient = z.infer<typeof coachClientSchema>;
export type CoachSchedule = z.infer<typeof coachScheduleSchema>;
export type MemberSession = z.infer<typeof memberSessionSchema>;
export type BookableCoach = z.infer<typeof bookableCoachSchema>;
export type MemberCoaching = z.infer<typeof memberCoachingSchema>;
export type AvailabilityForm = z.infer<typeof availabilityFormSchema>;
