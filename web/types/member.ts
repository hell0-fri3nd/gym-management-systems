import { z } from 'zod';

import { formatPeso } from '@/lib/format';
import { contactNumberSchema, emailSchema, requiredTextSchema } from '@/lib/validation';
import { createPageSchema } from '@/types/page';
import { paymentMethodSchema } from '@/types/payment-method';
import { visitMethodSchema } from '@/types/visit';

const MAX_NAME_LENGTH = 200;
const MAX_SEARCH_LENGTH = 200;
const FIRST_BIRTH_DATE = '1900-01-01';

const dateTimeSchema = z.iso.datetime({ offset: true });

export const toCentavos = (amount: string): number => {
  const [whole = '0', cents = ''] = amount.split('.');

  return Number(whole) * 100 + Number(cents.slice(0, 2).padEnd(2, '0'));
};

export const fromCentavos = (centavos: number): string =>
  `${Math.floor(centavos / 100)}.${String(centavos % 100).padStart(2, '0')}`;

const moneySchema = z.string().transform((amount) => fromCentavos(toCentavos(amount)));

export const memberIdSchema = z.uuid();

export const memberStatusSchema = z.enum(['active', 'expiring', 'expired']);

export const currentMembershipSchema = z.object({
  id: z.uuid(),
  package_id: z.uuid(),
  package_name: z.string(),
  starts_on: z.iso.date(),
  ends_on: z.iso.date(),
  status: memberStatusSchema,
});

export const memberListItemSchema = z.object({
  id: z.uuid(),
  account_number: z.string(),
  name: z.string(),
  contact_number: z.string(),
  email: z.string().nullable(),
  created_at: dateTimeSchema,
  membership: currentMembershipSchema.nullable(),
});

export const memberSchema = memberListItemSchema.extend({
  birth_date: z.iso.date(),
  emergency_contact_name: z.string(),
  emergency_contact_number: z.string(),
});

export const memberPageSchema = createPageSchema(memberListItemSchema);

export const memberFiltersSchema = z.object({
  status: z.enum(['all', ...memberStatusSchema.options]).catch('all'),
  q: z.string().trim().max(MAX_SEARCH_LENGTH).catch(''),
  page: z.coerce.number().int().positive().catch(1),
});

export const memberVisitSchema = z.object({
  id: z.uuid(),
  checked_in_at: dateTimeSchema.nullable(),
  checked_out_at: dateTimeSchema.nullable(),
  method: visitMethodSchema,
  handled_by: z.object({ name: z.string() }).nullable(),
});

export const memberVisitPageSchema = createPageSchema(memberVisitSchema);

export const membershipSchema = z.object({
  id: z.uuid(),
  package_id: z.uuid(),
  package_name: z.string(),
  payment_id: z.uuid(),
  starts_on: z.iso.date(),
  ends_on: z.iso.date(),
  status: memberStatusSchema.nullable(),
  cancelled_at: dateTimeSchema.nullable(),
});

export const membershipPageSchema = createPageSchema(membershipSchema);

export const memberPackSchema = z.object({
  id: z.uuid(),
  coach_user_id: z.uuid(),
  coach_name: z.string().nullable(),
  package_name: z.string(),
  session_count: z.number().int(),
  sessions_left: z.number().int(),
  is_cancelled: z.boolean(),
  created_at: dateTimeSchema,
});

export const memberPackPageSchema = createPageSchema(memberPackSchema);

export const memberPaymentSchema = z.object({
  id: z.uuid(),
  created_at: dateTimeSchema,
  item_name: z.string(),
  method: paymentMethodSchema,
  received_by_name: z.string().nullable(),
  amount: moneySchema,
  cancelled_at: dateTimeSchema.nullable(),
  cancelled_by_name: z.string().nullable(),
  cancel_reason: z.string().nullable(),
});

export const memberPaymentPageSchema = createPageSchema(memberPaymentSchema);

const personNameSchema = (message: string) =>
  requiredTextSchema(message).max(MAX_NAME_LENGTH, `Use ${MAX_NAME_LENGTH} characters or fewer.`);

export const createMemberDetailsSchema = (today: string) =>
  z.object({
    name: personNameSchema('Enter the full name.'),
    contact_number: contactNumberSchema,
    email: emailSchema('Enter a valid email address.'),
    birth_date: z.iso
      .date('Enter the birth date.')
      .refine((date) => date < today, 'Enter a date before today.')
      .refine((date) => date >= FIRST_BIRTH_DATE, 'Enter the full year of birth.'),
    emergency_contact_name: personNameSchema("Enter the emergency contact's name."),
    emergency_contact_number: contactNumberSchema,
  });

export const createMemberRegistrationSchema = (today: string) =>
  createMemberDetailsSchema(today).extend({
    has_consented: z.boolean().refine((hasConsented) => hasConsented, 'The member needs to agree before you continue.'),
  });

export const createStartDateSchema = (earliest: string, message: string) =>
  z.iso.date('Choose a start date.').refine((date) => date >= earliest, message);

export const createRegisterInputSchema = (today: string) =>
  createMemberRegistrationSchema(today).extend({
    package_id: z.uuid('Choose a package.'),
    payment_method: paymentMethodSchema,
    starts_on: createStartDateSchema(today, 'Choose today or later.'),
  });

export const renewInputSchema = z.object({
  package_id: z.uuid('Choose a package.'),
  method: paymentMethodSchema,
  starts_on: z.iso.date('Choose a start date.'),
});

export const registeredMemberSchema = z.object({
  id: z.uuid(),
  account_number: z.string(),
  name: z.string(),
  membership_ends_on: z.iso.date(),
  amount: moneySchema,
  is_password_link_sent: z.boolean(),
});

export const membershipSaleSchema = z.object({
  amount: moneySchema,
  ends_on: z.iso.date(),
});

export const reminderDeliverySchema = z.object({
  channel: z.string(),
  is_sent: z.boolean(),
  failure_reason: z.string().nullable(),
});

export const reminderResultSchema = z.object({ deliveries: z.array(reminderDeliverySchema) });

export const createAmountReceivedSchema = (total: string) =>
  z
    .string()
    .transform((value) => value.replace(/[₱,\s]/g, ''))
    .pipe(z.string().regex(/^\d{1,7}(\.\d{1,2})?$/, 'Enter the amount received.'))
    .transform(toCentavos)
    .refine((centavos) => centavos >= toCentavos(total), `Below the total. Enter ${formatPeso(total)} or more.`);

export type CurrentMembership = z.infer<typeof currentMembershipSchema>;
export type MemberListItem = z.infer<typeof memberListItemSchema>;
export type Member = z.infer<typeof memberSchema>;
export type MemberFilters = z.infer<typeof memberFiltersSchema>;
export type MemberPage = z.infer<typeof memberPageSchema>;
export type MemberList = MemberPage & { counts: Record<MemberFilters['status'], number> };
export type MemberVisit = z.infer<typeof memberVisitSchema>;
export type MemberVisitPage = z.infer<typeof memberVisitPageSchema>;
export type Membership = z.infer<typeof membershipSchema>;
export type MemberPack = z.infer<typeof memberPackSchema>;
export type MemberPayment = z.infer<typeof memberPaymentSchema>;
export type MemberPaymentPage = z.infer<typeof memberPaymentPageSchema>;
export type MemberOverview = {
  visits_this_month: number;
  visits_last_month: number;
  last_visit_at: string | null;
  memberships: (Membership & { amount: string | null })[];
  packs: MemberPack[];
};
export type MemberDetails = z.infer<ReturnType<typeof createMemberDetailsSchema>>;
export type MemberRegistration = z.infer<ReturnType<typeof createMemberRegistrationSchema>>;
export type RegisterInput = z.infer<ReturnType<typeof createRegisterInputSchema>>;
export type RenewInput = z.infer<typeof renewInputSchema>;
export type RegisteredMember = z.infer<typeof registeredMemberSchema>;
export type MembershipSale = z.infer<typeof membershipSaleSchema>;
export type ReminderDelivery = z.infer<typeof reminderDeliverySchema>;
