import { Button } from '@/components/ui/button';
import { formatGymTime } from '@/lib/clock';
import type { Payment } from '@/types/payment';

import { getPersonName, METHOD_LABELS } from '../_lib/payment-format';
import CustomPaymentAmount from './custom-payment-amount';
import CustomPaymentItem from './custom-payment-item';

type CustomPaymentCardsProps = {
  payments: Payment[];
  onCancel: (payment: Payment) => void;
};

const getRows = (payment: Payment) => [
  { label: 'Time', value: <span className="font-semibold tabular-nums">{formatGymTime(payment.created_at)}</span> },
  { label: 'Member', value: <span className="font-medium">{getPersonName(payment)}</span> },
  { label: 'Item', value: <CustomPaymentItem payment={payment} /> },
  { label: 'Method', value: METHOD_LABELS[payment.method] },
  { label: 'Received by', value: payment.received_by_name ?? '—' },
  { label: 'Amount', value: <CustomPaymentAmount payment={payment} /> },
];

const CustomPaymentCards = ({ payments, onCancel }: CustomPaymentCardsProps) => (
  <ul className="flex flex-col lg:hidden">
    {payments.map((payment) => (
      <li key={payment.id} className="flex flex-col gap-3 border-b py-4 first:pt-0">
        <dl className="flex flex-col gap-2 text-sm">
          {getRows(payment).map((row) => (
            <div key={row.label} className="flex justify-between gap-4">
              <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
              <dd className="min-w-0 text-right wrap-break-word">{row.value}</dd>
            </div>
          ))}
        </dl>
        {!payment.cancelled_at && (
          <Button
            variant="secondary"
            aria-label={`Cancel payment from ${getPersonName(payment)}`}
            onClick={() => onCancel(payment)}
          >
            Cancel
          </Button>
        )}
      </li>
    ))}
  </ul>
);

export default CustomPaymentCards;
