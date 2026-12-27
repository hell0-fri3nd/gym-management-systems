import type { ComponentProps } from 'react';

import CustomField from '@/components/custom/custom-field';
import { Input } from '@/components/ui/input';
import { SAMPLE_TODAY } from '@/lib/format';
import type { MemberDetails } from '@/types/member';

type CustomDetailFieldProps = {
  name: keyof MemberDetails;
  label: string;
  values: MemberDetails;
  errors: Record<string, string>;
  onChange: (name: keyof MemberDetails, value: string) => void;
  hint?: string;
  className?: string;
};

const INPUT_PROPS = {
  full_name: { type: 'text' },
  contact_number: { type: 'tel', inputMode: 'numeric' },
  email: { type: 'email' },
  birth_date: { type: 'date', max: SAMPLE_TODAY },
  emergency_contact_name: { type: 'text' },
  emergency_contact_number: { type: 'tel', inputMode: 'numeric' },
} as const satisfies Record<keyof MemberDetails, ComponentProps<'input'>>;

const CustomDetailField = ({ name, label, values, errors, onChange, hint, className }: CustomDetailFieldProps) => (
  <CustomField id={name} label={label} hint={hint} error={errors[name]} className={className}>
    <Input
      {...INPUT_PROPS[name]}
      name={name}
      autoComplete="off"
      value={values[name]}
      onChange={(event) => onChange(name, event.target.value)}
    />
  </CustomField>
);

export default CustomDetailField;
