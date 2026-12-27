import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { formatPeso } from '@/lib/format';
import { formatDayLabel } from '@/lib/report-copy';
import type { ShiftSummary } from '@/types/report';

import CustomReportTable from './custom-report-table';

type CustomShiftSummariesProps = {
  shifts: ShiftSummary[];
};

const getDifference = (difference: string) => {
  if (difference === '0.00') return { tone: 'active', label: 'Exact' } as const;
  if (difference.startsWith('-')) return { tone: 'expired', label: `${formatPeso(difference.slice(1))} short` } as const;

  return { tone: 'expiring', label: `${formatPeso(difference)} over` } as const;
};

const CustomShiftSummaries = ({ shifts }: CustomShiftSummariesProps) => (
  <div className="flex flex-col gap-6">
    <CustomReportTable
      label="Shift summaries"
      columns={['Date', 'Staff', 'Hours', 'Cash expected', 'Cash counted', 'Difference', 'Note']}
      rows={shifts.map((shift) => ({
        id: shift.id,
        title: formatDayLabel(shift.date),
        cells: [
          <span key="staff" className="font-medium">{shift.staff_name}</span>,
          shift.hours_label,
          formatPeso(shift.cash_expected),
          formatPeso(shift.cash_counted),
          <CustomStatusBadge key="difference" appearance="plain" {...getDifference(shift.difference)} />,
          shift.note ?? <span key="note" className="text-muted-foreground">None</span>,
        ],
      }))}
    />
    <p className="text-sm text-muted-foreground">
      Staff close their shift on the Payments page. A closed summary can&apos;t be edited.
    </p>
  </div>
);

export default CustomShiftSummaries;
