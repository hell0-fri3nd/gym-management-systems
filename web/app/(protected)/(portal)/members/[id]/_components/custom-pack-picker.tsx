'use client';

import { useId } from 'react';

import CustomChoiceCard from '@/components/custom/custom-choice-card';
import { RadioGroup } from '@/components/ui/radio-group';
import { formatPeso } from '@/lib/format';

import { formatSessions, type PackOption } from '../_lib/pack-sale';

type CustomPackPickerProps = {
  packages: PackOption[];
  value: string;
  onChange: (packageId: string) => void;
};

const CustomPackPicker = ({ packages, value, onChange }: CustomPackPickerProps) => {
  const id = useId();

  return (
    <div className="flex flex-col gap-3">
      <p id={`${id}-label`} className="text-sm font-medium">
        Package
      </p>
      <RadioGroup aria-labelledby={`${id}-label`} value={value} onValueChange={onChange} className="gap-3">
        {packages.map((option) => (
          <CustomChoiceCard
            key={option.id}
            id={`${id}-${option.id}`}
            value={option.id}
            title={option.name}
            description={formatSessions(option.length)}
            trailing={formatPeso(option.price)}
          />
        ))}
      </RadioGroup>
    </div>
  );
};

export default CustomPackPicker;
