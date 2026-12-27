import { z } from 'zod';

const kindSchema = z.enum(['day_pass', 'membership', 'coaching']);
const statusSchema = z.enum(['active', 'expiring', 'expired']);

export const amountSchema = z
  .string()
  .regex(/^\d+(\.\d+)?$/)
  .transform(Number);

export const packageSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  kind: kindSchema,
  length: z.number().int().positive(),
  price: amountSchema,
  currency: z.literal('PHP'),
  is_on_sale: z.boolean(),
});

export const packageListItemSchema = packageSchema.extend({ sold_this_month: z.number().int().min(0).nullable() });

export const saleSchema = z.strictObject({
  payment_id: z.uuid(),
  amount: amountSchema,
  currency: z.literal('PHP'),
  membership_id: z.uuid().nullable(),
  ends_on: z.iso.date().nullable(),
  coaching_pack_id: z.uuid().nullable(),
});

export const paymentSchema = z.strictObject({
  id: z.uuid(),
  member_user_id: z.uuid().nullable(),
  guest_id: z.uuid().nullable(),
  person_name: z.string().nullable(),
  package_id: z.uuid(),
  item_name: z.string(),
  amount: amountSchema,
  currency: z.literal('PHP'),
  method: z.enum(['cash', 'gcash']),
  received_by_user_id: z.uuid(),
  received_by_name: z.string().nullable(),
  created_at: z.iso.datetime(),
  cancelled_at: z.iso.datetime().nullable(),
  cancelled_by_name: z.string().nullable(),
  cancel_reason: z.string().nullable(),
});

export const membershipSchema = z.strictObject({
  id: z.uuid(),
  package_id: z.uuid(),
  package_name: z.string(),
  payment_id: z.uuid(),
  starts_on: z.iso.date(),
  ends_on: z.iso.date(),
  status: statusSchema.nullable(),
  cancelled_at: z.iso.datetime().nullable(),
});

export const renewalSchema = z.strictObject({
  membership_id: z.uuid(),
  member_user_id: z.uuid(),
  member_name: z.string().nullable(),
  contact_number: z.string().nullable(),
  email: z.string().nullable(),
  account_number: z.string().nullable(),
  package_id: z.uuid(),
  package_name: z.string(),
  ends_on: z.iso.date(),
  status: statusSchema,
});

export const memberPackSchema = z.strictObject({
  id: z.uuid(),
  coach_user_id: z.uuid(),
  coach_name: z.string().nullable(),
  package_name: z.string(),
  session_count: z.number().int().positive(),
  sessions_left: z.number().int().min(0),
  is_cancelled: z.boolean(),
  created_at: z.iso.datetime(),
});

export const coachingPackSchema = z.strictObject({
  id: z.uuid(),
  member_user_id: z.uuid(),
  coach_user_id: z.uuid(),
  coach_name: z.string().nullable(),
  package_name: z.string(),
  session_count: z.number().int().positive(),
  is_cancelled: z.boolean(),
  created_at: z.iso.datetime(),
});
