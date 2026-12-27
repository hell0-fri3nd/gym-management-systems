import Link from 'next/link';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';
import { formatPeso } from '@/lib/format';

import { fromCentavos } from '../../_lib/money';
import CustomShiftDifference from './custom-shift-difference';

type CustomShiftClosedProps = {
  expectedCentavos: number;
  countedCentavos: number;
  note: string;
};

const CustomShiftClosed = ({ expectedCentavos, countedCentavos, note }: CustomShiftClosedProps) => (
  <div className="flex flex-col gap-6">
    <div role="status">
      <CustomStatusBadge tone="active" label="Shift closed and sent to the Admin" />
    </div>
    <CustomDetailList
      items={[
        { label: 'Cash expected', value: formatPeso(fromCentavos(expectedCentavos)) },
        { label: 'Cash counted', value: formatPeso(fromCentavos(countedCentavos)) },
        { label: 'Note for the Admin', value: note || 'None' },
      ]}
    />
    <CustomShiftDifference centavos={countedCentavos - expectedCentavos} />
    <Button asChild className="w-full md:w-fit">
      <Link href="/payments">Back to payments</Link>
    </Button>
    <p className="text-sm text-muted-foreground">
      The summary can&apos;t be edited. The Admin sees it in Reports.
    </p>
  </div>
);

export default CustomShiftClosed;
