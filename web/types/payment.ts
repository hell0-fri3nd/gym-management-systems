import { z } from 'zod';

import { requiredTextSchema } from '@/lib/validation';
import { moneySchema } from '@/types/money';
import { createPageSchema } from '@/types/page';
import { paymentMethodSchema } from '@/types/payment-method';

export const paymentSchema = z.object({
  id: z.uuid(),
  created_at: z.iso.datetime({ offset: true }),
  person_name: z.string().nullable(),
  package_id: z.uuid(),
  item_name: z.string(),
  method: paymentMethodSchema,
  received_by_name: z.string().nullable(),
  amount: moneySchema,
  cancelled_at: z.iso.datetime({ offset: true }).nullable(),
  cancelled_by_name: z.string().nullable(),
  cancel_reason: z.string().nullable(),
});

export const paymentPageSchema = createPageSchema(paymentSchema);

export const paymentSearchSchema = z.object({ q: z.string().trim().max(200).catch('') });

export const paymentRecordSchema = z.object({
  member_user_id: z.uuid('Choose a member.'),
  package_id: z.uuid('Choose a package.'),
  coach_user_id: z.uuid('Choose a coach.').nullable(),
  method: paymentMethodSchema,
});

export const paymentRecordedSchema = z.object({
  payment_id: z.uuid(),
  amount: moneySchema,
  ends_on: z.iso.date().nullable(),
});

export const paymentCancelSchema = z.object({
  reason: requiredTextSchema('Say why this payment is cancelled.').max(500, 'Use 500 characters or fewer.'),
  password: z.string().min(1, "Enter the Admin's password.").max(1024, 'This password is too long.'),
});

export type Payment = z.infer<typeof paymentSchema>;
export type PaymentRecord = z.infer<typeof paymentRecordSchema>;
export type PaymentRecorded = z.infer<typeof paymentRecordedSchema>;
export type PaymentCancel = z.infer<typeof paymentCancelSchema>;
