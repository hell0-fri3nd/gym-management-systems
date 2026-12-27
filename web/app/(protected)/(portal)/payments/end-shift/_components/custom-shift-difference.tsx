import { CircleCheck, TriangleAlert } from 'lucide-react';

import { formatPeso } from '@/lib/format';

import { fromCentavos } from '../../_lib/money';

type CustomShiftDifferenceProps = {
  centavos: number;
  hint?: string;
};

const CustomShiftDifference = ({ centavos, hint }: CustomShiftDifferenceProps) => {
  if (centavos === 0) {
    return (
      <p className="flex items-center gap-3 rounded-xl bg-muted p-4 text-sm font-medium text-active">
        <CircleCheck aria-hidden="true" className="size-5 shrink-0" />
        The cash matches.
      </p>
    );
  }

  return (
    <p className="flex items-center gap-3 rounded-xl bg-muted p-4 text-sm font-medium text-destructive">
      <TriangleAlert aria-hidden="true" className="size-5 shrink-0" />
      {formatPeso(fromCentavos(Math.abs(centavos)))} {centavos < 0 ? 'short' : 'over'}.{hint && ` ${hint}`}
    </p>
  );
};

export default CustomShiftDifference;
