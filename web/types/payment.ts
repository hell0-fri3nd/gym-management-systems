import { z } from 'zod';

import { paymentMethodSchema } from '@/types/payment-method';

export const paymentSchema = z.object({
  id: z.string(),
  paid_at: z.iso.datetime(),
  payer_name: z.string(),
  item: z.string(),
  category: z.enum(['membership', 'day_pass']),
  method: paymentMethodSchema,
  received_by: z.string(),
  amount: z.string(),
  membership_after_cancel: z.enum(['expired', 'earlier_end_date', 'none']).nullable(),
  cancellation: z.object({ cancelled_by: z.string(), reason: z.string() }).nullable(),
});

export const shiftSchema = z.object({
  id: z.string(),
  staff_name: z.string(),
  starts_at: z.iso.datetime(),
  ends_at: z.iso.datetime(),
});

export type Payment = z.infer<typeof paymentSchema>;
export type PaymentCancellation = NonNullable<Payment['cancellation']>;
export type Shift = z.infer<typeof shiftSchema>;
