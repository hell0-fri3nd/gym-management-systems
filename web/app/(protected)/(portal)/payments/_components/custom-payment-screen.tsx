'use client';

import { useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { ReceiptText } from 'lucide-react';
import { z } from 'zod';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomStatRow from '@/components/custom/custom-stat-row';
import { Button } from '@/components/ui/button';
import { formatPeso } from '@/lib/format';
import type { PackageKind } from '@/types/package';
import type { Payment } from '@/types/payment';

import { fromCentavos } from '../_lib/money';
import { summarizePayments } from '../_lib/payment-summary';
import CustomPaymentCancelDialog from './custom-payment-cancel-dialog';
import CustomPaymentCards from './custom-payment-cards';
import CustomPaymentTable from './custom-payment-table';

const PAGE_SIZE = 8;

const pageSchema = z.coerce.number().int().min(1).catch(1);

type CustomPaymentScreenProps = {
  payments: Payment[];
  packageKinds: Partial<Record<string, PackageKind>>;
  isAdmin: boolean;
};

const formatCentavos = (centavos: number) => formatPeso(fromCentavos(centavos));

const CustomPaymentScreen = ({ payments, packageKinds, isAdmin }: CustomPaymentScreenProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<Payment | null>(null);

  const passwordNote = `Cancelling a payment needs ${isAdmin ? 'your' : "the Admin's"} password and a reason.`;
  const summary = summarizePayments(payments);
  const pageCount = Math.max(1, Math.ceil(payments.length / PAGE_SIZE));
  const page = Math.min(pageSchema.parse(searchParams.get('page')), pageCount);
  const visible = payments.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const goToPage = (nextPage: number) =>
    window.history.pushState(null, '', nextPage === 1 ? pathname : `${pathname}?page=${nextPage}`);

  return (
    <>
      <CustomStatRow
        stats={[
          {
            label: 'Total today',
            value: formatCentavos(summary.counted.centavos),
            hint: `${summary.counted.count} ${summary.counted.count === 1 ? 'payment' : 'payments'}`,
          },
          { label: 'Cash', value: formatCentavos(summary.cash.centavos), hint: 'Should be in the drawer' },
          { label: 'GCash', value: formatCentavos(summary.gcash.centavos), hint: 'Check against the GCash app' },
          {
            label: 'Cancelled',
            value: String(summary.cancelled.count),
            hint: `${formatCentavos(summary.cancelled.centavos)}, not counted`,
          },
        ]}
      />
      {payments.length === 0 ? (
        <CustomEmptyState icon={ReceiptText} title="No payments yet today" hint="Payments show up here once recorded." />
      ) : (
        <section aria-label="Payments today" className="flex min-w-0 flex-col gap-6">
          <CustomPaymentTable payments={visible} onCancel={setSelected} />
          <CustomPaymentCards payments={visible} onCancel={setSelected} />
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {visible.length} of {payments.length}. {passwordNote}
            </p>
            <nav aria-label="Payment pages" className="flex gap-2 *:flex-1 md:*:flex-none">
              <Button variant="secondary" disabled={page === 1} onClick={() => goToPage(page - 1)}>
                Previous
              </Button>
              <Button variant="secondary" disabled={page === pageCount} onClick={() => goToPage(page + 1)}>
                Next
              </Button>
            </nav>
          </div>
        </section>
      )}
      {selected && (
        <CustomPaymentCancelDialog
          payment={selected}
          kind={packageKinds[selected.package_id]}
          isAdmin={isAdmin}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
};

export default CustomPaymentScreen;
