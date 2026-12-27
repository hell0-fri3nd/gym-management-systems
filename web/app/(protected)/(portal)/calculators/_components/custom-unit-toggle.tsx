'use client';

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { type Unit, unitSchema } from '@/types/measurement';

type CustomUnitToggleProps = {
  unit: Unit;
  onChange: (unit: Unit) => void;
};

const UNITS = [
  { value: 'metric', label: 'Metric' },
  { value: 'imperial', label: 'Imperial' },
] as const satisfies { value: Unit; label: string }[];

const CustomUnitToggle = ({ unit, onChange }: CustomUnitToggleProps) => (
  <RadioGroup
    aria-label="Units"
    value={unit}
    onValueChange={(value) => onChange(unitSchema.parse(value))}
    className="flex w-fit gap-1 rounded-xl bg-muted p-1"
  >
    {UNITS.map(({ value, label }) => (
      <label
        key={value}
        htmlFor={`unit-${value}`}
        className="flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-medium text-muted-foreground hover:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-data-[state=checked]:bg-background has-data-[state=checked]:text-foreground has-data-[state=checked]:shadow-sm"
      >
        <span className="sr-only">
          <RadioGroupItem id={`unit-${value}`} value={value} />
        </span>
        {label}
      </label>
    ))}
  </RadioGroup>
);

export default CustomUnitToggle;
