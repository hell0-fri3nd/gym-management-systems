import type { Payment } from '@/types/payment';

import { toCentavos } from './money';

type PaymentGroup = { count: number; centavos: number };

type PaymentSummary = {
  counted: PaymentGroup;
  cash: PaymentGroup;
  gcash: PaymentGroup;
  cancelled: PaymentGroup;
};

const createGroup = (payments: Payment[]): PaymentGroup => ({
  count: payments.length,
  centavos: payments.reduce((total, payment) => total + toCentavos(payment.amount), 0),
});

export const summarizePayments = (payments: Payment[]): PaymentSummary => {
  const counted = payments.filter(({ cancelled_at: cancelledAt }) => !cancelledAt);

  return {
    counted: createGroup(counted),
    cash: createGroup(counted.filter(({ method }) => method === 'cash')),
    gcash: createGroup(counted.filter(({ method }) => method === 'gcash')),
    cancelled: createGroup(payments.filter(({ cancelled_at: cancelledAt }) => cancelledAt)),
  };
};
