'use client';

import CustomField from '@/components/custom/custom-field';
import { Input } from '@/components/ui/input';

type CustomNumberFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
};

const CustomNumberField = ({ id, label, hint, error, value, onChange }: CustomNumberFieldProps) => (
  <CustomField id={id} label={label} hint={hint} error={error}>
    <Input
      name={id}
      inputMode="decimal"
      autoComplete="off"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  </CustomField>
);

export default CustomNumberField;
