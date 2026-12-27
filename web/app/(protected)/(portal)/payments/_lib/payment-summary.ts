import type { Payment } from '@/types/payment';

import { toCentavos } from './money';

type PaymentGroup = { count: number; centavos: number };

export type PaymentSummary = {
  counted: PaymentGroup;
  cash: PaymentGroup;
  gcash: PaymentGroup;
  memberships: PaymentGroup;
  dayPasses: PaymentGroup;
  cancelled: PaymentGroup;
};

const createGroup = (payments: Payment[]): PaymentGroup => ({
  count: payments.length,
  centavos: payments.reduce((total, payment) => total + toCentavos(payment.amount), 0),
});

export const summarizePayments = (payments: Payment[]): PaymentSummary => {
  const counted = payments.filter(({ cancellation }) => !cancellation);

  return {
    counted: createGroup(counted),
    cash: createGroup(counted.filter(({ method }) => method === 'cash')),
    gcash: createGroup(counted.filter(({ method }) => method === 'gcash')),
    memberships: createGroup(counted.filter(({ category }) => category === 'membership')),
    dayPasses: createGroup(counted.filter(({ category }) => category === 'day_pass')),
    cancelled: createGroup(payments.filter(({ cancellation }) => cancellation)),
  };
};
