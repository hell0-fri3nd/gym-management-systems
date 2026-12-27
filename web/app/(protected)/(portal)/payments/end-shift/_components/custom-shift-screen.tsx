'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import CustomSection from '@/components/custom/custom-section';
import { formatPeso } from '@/lib/format';
import type { Shift } from '@/types/payment';

import { fromCentavos } from '../../_lib/money';
import { formatTime } from '../../_lib/payment-format';
import type { PaymentSummary } from '../../_lib/payment-summary';
import CustomShiftClosed from './custom-shift-closed';
import CustomShiftForm from './custom-shift-form';

type CustomShiftScreenProps = {
  shift: Shift;
  summary: PaymentSummary;
};

type ShiftCount = { countedCentavos: number; note: string };

const formatCentavos = (centavos: number) => formatPeso(fromCentavos(centavos));

const CustomShiftScreen = ({ shift, summary }: CustomShiftScreenProps) => {
  const [closedCount, setClosedCount] = useState<ShiftCount | null>(null);
  const hours = `${formatTime(shift.starts_at)} to ${formatTime(shift.ends_at)}`;
  const rows = [
    { label: `Memberships, ${summary.memberships.count}`, value: formatCentavos(summary.memberships.centavos) },
    { label: `Walk-ins and day passes, ${summary.dayPasses.count}`, value: formatCentavos(summary.dayPasses.centavos) },
    {
      label: `Cancelled, ${summary.cancelled.count}`,
      value: `${formatCentavos(summary.cancelled.centavos)} not counted`,
    },
    { label: 'GCash', value: formatCentavos(summary.gcash.centavos) },
  ];

  const handleClose = (count: ShiftCount) => {
    setClosedCount(count);
    toast.success('Shift closed', { description: 'The summary was sent to the Admin.' });
  };

  return (
    <CustomSection
      title={`End of shift, ${shift.staff_name}`}
      description={closedCount ? `${hours}. Closed.` : `${hours}. Count the cash in the drawer before closing.`}
      className="max-w-2xl gap-6"
    >
      <dl className="flex flex-col divide-y border-t text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 py-4">
            <dt className="min-w-0 font-medium">{row.label}</dt>
            <dd className="shrink-0 text-muted-foreground tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
      {closedCount ? (
        <CustomShiftClosed
          expectedCentavos={summary.cash.centavos}
          countedCentavos={closedCount.countedCentavos}
          note={closedCount.note}
        />
      ) : (
        <CustomShiftForm
          staffName={shift.staff_name}
          expectedCentavos={summary.cash.centavos}
          onClose={handleClose}
        />
      )}
    </CustomSection>
  );
};

export default CustomShiftScreen;
