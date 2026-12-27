import { z } from 'zod';

export const checkInMemberSchema = z.object({
  id: z.string(),
  name: z.string(),
  account_number: z.string(),
  contact_number: z.string(),
  package_name: z.string(),
  end_date: z.iso.date(),
  last_check_in_at: z.iso.datetime().nullable(),
});

const waitingBaseSchema = z.object({
  id: z.string(),
  name: z.string(),
  contact_number: z.string(),
  requested_at: z.iso.datetime(),
});

export const waitingVisitSchema = z.discriminatedUnion('kind', [
  waitingBaseSchema.extend({ kind: z.literal('guest_in') }),
  waitingBaseSchema.extend({
    kind: z.literal('guest_out'),
    walk_in_id: z.string(),
    day_pass_paid_at: z.iso.datetime(),
  }),
  waitingBaseSchema.extend({ kind: z.literal('name_mismatch'), member: checkInMemberSchema }),
  waitingBaseSchema.extend({ kind: z.literal('expired_member'), member: checkInMemberSchema }),
]);

export const doneVisitSchema = z.object({
  id: z.string(),
  name: z.string(),
  person: z.enum(['member', 'guest']),
  direction: z.enum(['in', 'out']),
  occurred_at: z.iso.datetime(),
  source: z.enum(['app', 'form', 'staff']),
  handled_by: z.string().nullable(),
  checked_in_at: z.iso.datetime(),
  membership_end_date: z.iso.date().nullable(),
});

export const walkInVisitSchema = z.object({
  id: z.string(),
  name: z.string(),
  contact_number: z.string(),
  checked_in_at: z.iso.datetime(),
  checked_out_at: z.iso.datetime().nullable(),
});

export const knownGuestSchema = z.object({
  contact_number: z.string(),
  name: z.string(),
});

export const checkInOverviewSchema = z.object({
  checked_in_count: z.number().int(),
  day_pass_price: z.string(),
  members: z.array(checkInMemberSchema),
  waiting: z.array(waitingVisitSchema),
  done: z.array(doneVisitSchema),
  walk_ins: z.array(walkInVisitSchema),
  known_guests: z.array(knownGuestSchema),
});

export type CheckInMember = z.infer<typeof checkInMemberSchema>;
export type WaitingVisit = z.infer<typeof waitingVisitSchema>;
export type DoneVisit = z.infer<typeof doneVisitSchema>;
export type WalkInVisit = z.infer<typeof walkInVisitSchema>;
export type KnownGuest = z.infer<typeof knownGuestSchema>;
export type CheckInOverview = z.infer<typeof checkInOverviewSchema>;
