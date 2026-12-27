import { z } from 'zod';

import { moneySchema } from '@/types/money';
import { paymentMethodSchema } from '@/types/payment-method';

const coachChoiceSchema = z.uuid('Choose a coach.');

export const packIdSchema = z.uuid();

export const packSaleInputSchema = z.object({
  package_id: z.uuid('Choose a package.'),
  coach_user_id: coachChoiceSchema,
  method: paymentMethodSchema,
});

export const packSaleSchema = z.object({
  coaching_pack_id: z.uuid(),
  amount: moneySchema,
});

export const packCoachInputSchema = z.object({ coach_user_id: coachChoiceSchema });

export const packCoachSchema = z.object({
  member_user_id: z.uuid(),
  coach_name: z.string().nullable(),
});

export type PackSaleInput = z.infer<typeof packSaleInputSchema>;
export type PackSale = z.infer<typeof packSaleSchema>;
export type PackCoachInput = z.infer<typeof packCoachInputSchema>;
export type PackCoach = z.infer<typeof packCoachSchema>;
