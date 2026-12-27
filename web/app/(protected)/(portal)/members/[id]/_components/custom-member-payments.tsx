import { ReceiptText } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { formatGymTime, toGymDate } from '@/lib/clock';
import { formatPeso } from '@/lib/format';
import type { MemberPayment, MemberPaymentPage } from '@/types/member';

import CustomRecordPagination from '../../_components/custom-record-pagination';
import CustomRecordTable from '../../_components/custom-record-table';
import { formatDateWithYear } from '../../_lib/format-date';

type CustomMemberPaymentsProps = {
  list: MemberPaymentPage;
  getHref: (page: number) => string;
};

const COLUMNS = [
  { key: 'date', label: 'Date' },
  { key: 'item', label: 'Item' },
  { key: 'method', label: 'Method' },
  { key: 'received_by', label: 'Received by' },
  { key: 'amount', label: 'Amount' },
];

const METHOD_LABELS = { cash: 'Cash', gcash: 'GCash' } as const satisfies Record<MemberPayment['method'], string>;

const formatPaidAt = (paidAt: string) => `${formatDateWithYear(toGymDate(paidAt))}, ${formatGymTime(paidAt)}`;

const describeCancellation = ({ cancelled_by_name: name, cancel_reason: reason }: MemberPayment) =>
  `Cancelled${name ? ` by ${name}` : ''}${reason ? `: ${reason}` : ''}`;

const CustomMemberPayments = ({ list, getHref }: CustomMemberPaymentsProps) => {
  if (list.items.length === 0) {
    return <CustomEmptyState icon={ReceiptText} title="No payments yet" hint="Payments show up here once recorded." />;
  }

  return (
    <section aria-label="Payments" className="flex flex-col gap-4">
      <CustomRecordTable
        label="Payments"
        columns={COLUMNS}
        rows={list.items.map((payment) => ({
          id: payment.id,
          cells: {
            date: <span className="tabular-nums">{formatPaidAt(payment.created_at)}</span>,
            item: (
              <div className="flex flex-col items-end gap-1 lg:items-start">
                {payment.item_name}
                {payment.cancelled_at && (
                  <CustomStatusBadge
                    tone="expired"
                    label={describeCancellation(payment)}
                    appearance="plain"
                    className="shrink justify-start text-left"
                  />
                )}
              </div>
            ),
            method: METHOD_LABELS[payment.method],
            received_by: payment.received_by_name ?? '—',
            amount: payment.cancelled_at ? (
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
      <CustomRecordPagination list={list} getHref={getHref} />
    </section>
  );
};

export default CustomMemberPayments;
