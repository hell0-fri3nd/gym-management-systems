import { formatGymTime } from '@/lib/clock';
import { formatPeso } from '@/lib/format';
import type { PackageKind } from '@/types/package';
import type { Payment } from '@/types/payment';
import type { PaymentMethod } from '@/types/payment-method';

const METHOD_WORDS = { cash: 'cash', gcash: 'GCash' } as const satisfies Record<PaymentMethod, string>;

const CANCEL_EFFECTS = {
  day_pass: '.',
  membership: ', and the membership it paid for ends.',
  coaching: ', and the coaching pack it paid for ends.',
} as const satisfies Record<PackageKind, string>;

export const METHOD_LABELS = { cash: 'Cash', gcash: 'GCash' } as const satisfies Record<PaymentMethod, string>;

export const getPersonName = ({ person_name: name }: Pick<Payment, 'person_name'>): string => name ?? 'No name on record';

export const describeCancel = (payment: Payment, kind: PackageKind | undefined): string => {
  const paid = `${formatPeso(payment.amount)} ${METHOD_WORDS[payment.method]} from ${getPersonName(payment)}`;
  const receiver = payment.received_by_name ? `, received by ${payment.received_by_name}` : '';
  const effect = kind ? CANCEL_EFFECTS[kind] : '.';

  return `${paid} at ${formatGymTime(payment.created_at)}${receiver}. It stays on the record, marked as cancelled${effect}`;
};
