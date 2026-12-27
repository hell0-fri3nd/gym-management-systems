import { ReceiptText } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { formatDate, formatPeso } from '@/lib/format';
import type { MemberPayment } from '@/types/member';

import CustomRecordTable from '../../_components/custom-record-table';
import { formatGymTime, getGymDate } from '../../_lib/format-visit';

type CustomMemberPaymentsProps = {
  payments: MemberPayment[];
};

const COLUMNS = [
  { key: 'date', label: 'Date' },
  { key: 'item', label: 'Item' },
  { key: 'method', label: 'Method' },
  { key: 'received_by', label: 'Received by' },
  { key: 'amount', label: 'Amount' },
];

const METHOD_LABELS = { cash: 'Cash', gcash: 'GCash' } as const satisfies Record<MemberPayment['method'], string>;

const formatPaidAt = (paidAt: string) =>
  `${formatDate(getGymDate(paidAt), { month: 'short', day: 'numeric', year: 'numeric' })}, ${formatGymTime(paidAt)}`;

const CustomMemberPayments = ({ payments }: CustomMemberPaymentsProps) => {
  if (payments.length === 0) {
    return <CustomEmptyState icon={ReceiptText} title="No payments yet" hint="Payments show up here once recorded." />;
  }

  return (
    <section aria-label="Payments" className="flex flex-col gap-4">
      <CustomRecordTable
        label="Payments"
        columns={COLUMNS}
        rows={payments.map((payment) => ({
          id: payment.id,
          cells: {
            date: <span className="tabular-nums">{formatPaidAt(payment.paid_at)}</span>,
            item: (
              <div className="flex flex-col items-end gap-1 lg:items-start">
                {payment.item}
                {payment.cancelled_by && (
                  <CustomStatusBadge
                    tone="expired"
                    label={`Cancelled by ${payment.cancelled_by}: ${payment.cancel_reason}`}
                    appearance="plain"
                    className="shrink justify-start text-left"
                  />
                )}
              </div>
            ),
            method: METHOD_LABELS[payment.method],
            received_by: payment.received_by,
            amount: payment.cancelled_by ? (
              <del className="text-muted-foreground tabular-nums">{formatPeso(payment.amount)}</del>
            ) : (
              <span className="tabular-nums">{formatPeso(payment.amount)}</span>
            ),
          },
        }))}
      />
      <p className="text-sm text-muted-foreground">
        Cancelled payments stay on the record with who cancelled them and why.
      </p>
    </section>
  );
};

export default CustomMemberPayments;
