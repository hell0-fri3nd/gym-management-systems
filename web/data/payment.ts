import 'server-only';

import { fetchAllItems } from '@/data/all-items';
import { apiFetch } from '@/data/api-client';
import {
  type Payment,
  type PaymentCancel,
  paymentPageSchema,
  type PaymentRecord,
  type PaymentRecorded,
  paymentRecordedSchema,
  paymentSchema,
} from '@/types/payment';

export const paymentData = {
  listByDay: async (day: string): Promise<Payment[]> => {
    const oldestFirst = await fetchAllItems('/payments', paymentPageSchema, { day, sort: 'created_at' });

    return oldestFirst.toReversed();
  },

  record: (input: PaymentRecord): Promise<PaymentRecorded> =>
    apiFetch('/payments', { method: 'POST', body: input, schema: paymentRecordedSchema }),

  cancel: (id: string, { reason, password }: PaymentCancel): Promise<Payment> =>
    apiFetch(`/payments/${id}/cancel`, { method: 'POST', body: { reason, password }, schema: paymentSchema }),
};
