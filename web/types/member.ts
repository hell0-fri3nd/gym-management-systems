import { z } from 'zod';

import { formatPeso, SAMPLE_TODAY } from '@/lib/format';
import { contactNumberSchema, requiredTextSchema } from '@/lib/validation';
import { paymentMethodSchema } from '@/types/payment-method';

export const memberStatusSchema = z.enum(['active', 'expiring', 'expired']);

export const memberSchema = z.object({
  id: z.string(),
  account_number: z.string(),
  full_name: z.string(),
  contact_number: z.string(),
  email: z.string(),
  birth_date: z.iso.date(),
  emergency_contact_name: z.string(),
  emergency_contact_number: z.string(),
  joined_on: z.iso.date(),
  package_id: z.string(),
  package_name: z.string(),
  ends_on: z.iso.date(),
  days_left: z.number().int(),
  status: memberStatusSchema,
  last_visit_on: z.iso.date().nullable(),
});

export const memberFiltersSchema = z.object({
  status: z.enum(['all', ...memberStatusSchema.options]).catch('all'),
  q: z.string().trim().catch(''),
  page: z.coerce.number().int().positive().catch(1),
});

export const memberListSchema = z.object({
  items: z.array(memberSchema),
  first: z.number().int(),
  total: z.number().int(),
  page: z.number().int(),
  has_next: z.boolean(),
  counts: z.object({
    all: z.number().int(),
    active: z.number().int(),
    expiring: z.number().int(),
    expired: z.number().int(),
  }),
});

export const memberVisitSchema = z.object({
  id: z.string(),
  checked_in_at: z.iso.datetime(),
  checked_out_at: z.iso.datetime().nullable(),
  method: z.enum(['app', 'form', 'staff']),
  handled_by: z.string().nullable(),
});

export const memberPurchaseSchema = z.object({
  id: z.string(),
  package_name: z.string(),
  starts_on: z.iso.date(),
  ends_on: z.iso.date().nullable(),
  sessions_left: z.number().int().nullable(),
  amount: z.string(),
  is_current: z.boolean(),
});

export const memberPaymentSchema = z.object({
  id: z.string(),
  paid_at: z.iso.datetime(),
  item: z.string(),
  method: paymentMethodSchema,
  received_by: z.string(),
  amount: z.string(),
  cancelled_by: z.string().nullable(),
  cancel_reason: z.string().nullable(),
});

export const memberActivitySchema = z.object({
  visits_this_month: z.number().int(),
  visits_last_month: z.number().int(),
  coaching: z.object({ left: z.number().int(), total: z.number().int(), coach: z.string() }).nullable(),
  visits: z.array(memberVisitSchema),
  purchases: z.array(memberPurchaseSchema),
  payments: z.array(memberPaymentSchema),
});

export const memberDetailsSchema = z.object({
  full_name: requiredTextSchema('Enter the full name.'),
  contact_number: contactNumberSchema,
  email: z.string().trim().pipe(z.email('Enter a valid email address.')),
  birth_date: z.iso
    .date('Enter the birth date.')
    .refine((date) => date < SAMPLE_TODAY, 'Enter a date before today.'),
  emergency_contact_name: requiredTextSchema("Enter the emergency contact's name."),
  emergency_contact_number: contactNumberSchema,
});

export const memberRegistrationSchema = memberDetailsSchema.extend({
  has_consented: z.boolean().refine((hasConsented) => hasConsented, 'The member needs to agree before you continue.'),
});

export const createStartDateSchema = (earliest: string, message: string) =>
  z.iso.date('Choose a start date.').refine((date) => date >= earliest, message);

export const toCentavos = (amount: string): number => {
  const [whole = '0', cents = ''] = amount.split('.');

  return Number(whole) * 100 + Number(cents.padEnd(2, '0'));
};

export const fromCentavos = (centavos: number): string =>
  `${Math.floor(centavos / 100)}.${String(centavos % 100).padStart(2, '0')}`;

export const createAmountReceivedSchema = (total: string) =>
  z
    .string()
    .transform((value) => value.replace(/[₱,\s]/g, ''))
    .pipe(z.string().regex(/^\d{1,7}(\.\d{1,2})?$/, 'Enter the amount received.'))
    .transform(toCentavos)
    .refine((centavos) => centavos >= toCentavos(total), `Below the total. Enter ${formatPeso(total)} or more.`);

export const getMembershipLabel = (daysLeft: number): string => {
  if (daysLeft < -1) return `Expired ${-daysLeft} days ago`;
  if (daysLeft === -1) return 'Expired yesterday';
  if (daysLeft === 0) return 'Expires today';
  if (daysLeft === 1) return 'Expires tomorrow';
  if (daysLeft <= 7) return `Expires in ${daysLeft} days`;

  return 'Active';
};

export type Member = z.infer<typeof memberSchema>;
export type MemberStatus = z.infer<typeof memberStatusSchema>;
export type MemberFilters = z.infer<typeof memberFiltersSchema>;
export type MemberList = z.infer<typeof memberListSchema>;
export type MemberVisit = z.infer<typeof memberVisitSchema>;
export type MemberPurchase = z.infer<typeof memberPurchaseSchema>;
export type MemberPayment = z.infer<typeof memberPaymentSchema>;
export type MemberActivity = z.infer<typeof memberActivitySchema>;
export type MemberDetails = z.infer<typeof memberDetailsSchema>;
export type MemberRegistration = z.infer<typeof memberRegistrationSchema>;
