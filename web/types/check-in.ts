import { z } from 'zod';

import { emailSchema, optionalContactNumberSchema, requiredTextSchema } from '@/lib/validation';
import { moneySchema } from '@/types/money';
import { createPageSchema } from '@/types/page';
import { paymentMethodSchema } from '@/types/payment-method';

const MAX_EMAIL_LENGTH = 320;
const MAX_NAME_LENGTH = 200;

const dateTimeSchema = z.iso.datetime({ offset: true });

const membershipStateSchema = z.enum(['active', 'expiring', 'expired']);

export const checkInMemberSchema = z.object({
  id: z.uuid(),
  account_number: z.string(),
  name: z.string(),
  membership: z
    .object({ package_name: z.string(), ends_on: z.iso.date(), status: membershipStateSchema })
    .nullable(),
});

export const checkInMemberPageSchema = createPageSchema(checkInMemberSchema);

export const visitPersonSchema = z.object({
  type: z.enum(['member', 'guest']),
  id: z.uuid(),
  name: z.string(),
});

export const deskVisitSchema = z.object({
  id: z.uuid(),
  state: z.enum(['waiting', 'checked_in', 'waiting_to_leave', 'checked_out', 'closed', 'undone']),
  method: z.enum(['app', 'qr_form', 'staff']),
  name: z.string(),
  contact_number: z.string().nullable(),
  requested_at: dateTimeSchema,
  leave_requested_at: dateTimeSchema.nullable(),
  checked_in_at: dateTimeSchema.nullable(),
  checked_out_at: dateTimeSchema.nullable(),
  person: visitPersonSchema.nullable(),
  email_owner: visitPersonSchema.nullable(),
  number_owner: visitPersonSchema.nullable(),
  membership: z.object({ state: membershipStateSchema, ends_on: z.iso.date() }).nullable(),
  payment_id: z.uuid().nullable(),
  handled_by: z.object({ name: z.string() }).nullable(),
  warning: z.object({ checked_in_at: dateTimeSchema }).nullable(),
});

export const deskVisitPageSchema = createPageSchema(deskVisitSchema);

export const dayPassPaymentSchema = z.object({
  id: z.uuid(),
  member_user_id: z.uuid().nullable(),
  guest_id: z.uuid().nullable(),
  package_id: z.uuid(),
  amount: moneySchema,
  method: paymentMethodSchema,
  received_by_name: z.string().nullable(),
  cancelled_at: dateTimeSchema.nullable(),
});

export const dayPassPaymentPageSchema = createPageSchema(dayPassPaymentSchema);

export const dayPassSaleResultSchema = z.object({ payment_id: z.uuid(), amount: moneySchema });

export const dayPassSaleSchema = z.object({ package_id: z.uuid(), method: paymentMethodSchema });

export const dayPassTargetSchema = z
  .object({
    visit_id: z.uuid().nullable(),
    member_user_id: z.uuid().nullable(),
    guest_id: z.uuid().nullable(),
  })
  .refine((target) => (target.member_user_id === null) !== (target.guest_id === null))
  .refine((target) => target.visit_id !== null || target.member_user_id !== null);

export const dayPassCheckInSchema = z.object({
  target: dayPassTargetSchema,
  sale: dayPassSaleSchema.nullable(),
});

export const walkInGuestSchema = z.object({
  email: emailSchema('Enter their full email, like name@example.com.').pipe(
    z.string().max(MAX_EMAIL_LENGTH, 'This email is too long.'),
  ),
  name: requiredTextSchema('Enter their full name.').max(MAX_NAME_LENGTH, 'Use at most 200 characters.'),
  contact_number: optionalContactNumberSchema,
  has_consented: z.literal(true, { error: 'Ask them to agree to the privacy notice first.' }),
});

export const walkInSchema = z.object({ guest: walkInGuestSchema, sale: dayPassSaleSchema });

export const checkInSearchSchema = z.object({ q: z.string().trim().max(200).catch('') });

export type CheckInMember = z.infer<typeof checkInMemberSchema>;
export type VisitPerson = z.infer<typeof visitPersonSchema>;
export type DeskVisit = z.infer<typeof deskVisitSchema>;
export type DeskVisitPage = z.infer<typeof deskVisitPageSchema>;
export type DayPassPayment = z.infer<typeof dayPassPaymentSchema>;
export type DayPassSale = z.infer<typeof dayPassSaleSchema>;
export type DayPassTarget = z.infer<typeof dayPassTargetSchema>;
export type WalkInGuest = z.infer<typeof walkInGuestSchema>;
export type WalkInInput = z.input<typeof walkInSchema>;

export type DayPass = {
  id: string;
  name: string;
  price: string;
};

export type Desk = {
  waiting: DeskVisit[];
  done: DeskVisit[];
  day_passes: DayPass[];
  paid_person_ids: string[];
};

export type MemberSearch = {
  query: string;
  members: CheckInMember[];
  total: number;
};

export type CheckInOutcome = { outcome: 'checked_in'; visit: DeskVisit } | { outcome: 'membership_ended' };

export type SettledDayPass = {
  payment_id: string;
  amount: string;
  method: z.infer<typeof paymentMethodSchema>;
  received_by: string;
  is_new: boolean;
};

export type DayPassEntry = {
  visit: DeskVisit;
  pass: SettledDayPass | null;
};
