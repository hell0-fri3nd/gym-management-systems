import { z } from 'zod';

export const paymentMethodSchema = z.enum(['cash', 'gcash']);

export type PaymentMethod = z.infer<typeof paymentMethodSchema>;
