'use client';

import { useId, useState } from 'react';

import CustomField from '@/components/custom/custom-field';
import { Input } from '@/components/ui/input';
import { formatPeso } from '@/lib/format';
import { createAmountReceivedSchema, fromCentavos, toCentavos } from '@/types/member';

type CustomCashReceivedProps = {
  total: string;
  value: string;
  onChange: (value: string) => void;
  hasSubmitted: boolean;
};

const CustomCashReceived = ({ total, value, onChange, hasSubmitted }: CustomCashReceivedProps) => {
  const id = useId();
  const [hasBlurred, setHasBlurred] = useState(false);
  const result = createAmountReceivedSchema(total).safeParse(value);
  const shouldShowError = hasSubmitted || (hasBlurred && value !== '');
  const error = shouldShowError ? result.error?.issues.at(0)?.message : undefined;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <CustomField id={id} label="Amount received" error={error}>
        <Input
          name="amount_received"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => setHasBlurred(true)}
        />
      </CustomField>
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Change</p>
        <p aria-live="polite" className="text-2xl font-semibold tracking-tight tabular-nums">
          {result.success ? formatPeso(fromCentavos(result.data - toCentavos(total))) : '—'}
        </p>
      </div>
    </div>
  );
};

export default CustomCashReceived;
