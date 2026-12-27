import { formatPeso } from '@/lib/format';
import type { Payment } from '@/types/payment';
import type { PaymentMethod } from '@/types/payment-method';

const TIME_FORMAT = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'Asia/Manila',
});

const METHOD_WORDS = { cash: 'cash', gcash: 'GCash' } as const satisfies Record<PaymentMethod, string>;

const CANCEL_EFFECTS = {
  expired: ', and their membership goes back to expired.',
  earlier_end_date: ', and their membership goes back to its earlier end date.',
  none: ', and the membership it paid for ends.',
} as const satisfies Record<NonNullable<Payment['membership_after_cancel']>, string>;

export const METHOD_LABELS = { cash: 'Cash', gcash: 'GCash' } as const satisfies Record<PaymentMethod, string>;

export const formatTime = (time: string): string => TIME_FORMAT.format(new Date(time)).replace(/\s/g, ' ');

export const describeCancel = (payment: Payment): string => {
  const paid = `${formatPeso(payment.amount)} ${METHOD_WORDS[payment.method]} from ${payment.payer_name}`;
  const received = `at ${formatTime(payment.paid_at)}, received by ${payment.received_by}`;
  const effect = payment.membership_after_cancel ? CANCEL_EFFECTS[payment.membership_after_cancel] : '.';

  return `${paid} ${received}. It stays on the record, marked as cancelled${effect}`;
};
