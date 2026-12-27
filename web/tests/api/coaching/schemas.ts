import { z } from 'zod';

const clockSchema = z.string().regex(/^\d{2}:\d{2}:00$/);

export const coachSchema = z.strictObject({
  id: z.uuid(),
  name: z.string().min(1),
  specialty: z.string().nullable(),
});

export const availableTimeSchema = z.strictObject({
  weekday: z.number().int().min(1).max(7).nullable(),
  available_date: z.iso.date().nullable(),
  start_time: clockSchema,
  end_time: clockSchema,
  session_minutes: z.number().int().min(15).max(240),
});

export const availabilitySchema = z.strictObject({ availabilities: z.array(availableTimeSchema) });

export const slotSchema = z.strictObject({
  starts_at: z.iso.datetime(),
  ends_at: z.iso.datetime(),
  is_taken: z.boolean(),
});

export const clientSchema = z.strictObject({
  member_user_id: z.uuid(),
  name: z.string().min(1),
  membership_status: z.enum(['active', 'expiring', 'expired']).nullable(),
  sessions_left: z.number().int().min(0),
  coaching_pack_id: z.uuid().nullable(),
});

export const sessionSchema = z.strictObject({
  id: z.uuid(),
  coaching_pack_id: z.uuid(),
  coach_user_id: z.uuid(),
  coach_name: z.string().nullable(),
  member_user_id: z.uuid().nullable(),
  member_name: z.string().nullable(),
  starts_at: z.iso.datetime(),
  ends_at: z.iso.datetime(),
  type: z.string().min(1).max(50),
  status: z.enum(['scheduled', 'done', 'missed', 'cancelled']),
  cancelled_at: z.iso.datetime().nullable(),
  is_returned: z.boolean().nullable(),
  created_at: z.iso.datetime(),
});

export type AvailableTime = z.infer<typeof availableTimeSchema>;
export type Session = z.infer<typeof sessionSchema>;
