'use client';

import { useId } from 'react';

import CustomChoiceCard from '@/components/custom/custom-choice-card';
import CustomField from '@/components/custom/custom-field';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { formatDate, formatPeso } from '@/lib/format';
import type { Package } from '@/types/package';

type CustomPackagePickerProps = {
  packages: Package[];
  packageId: string;
  onPackageChange: (packageId: string) => void;
  lastPackageId?: string;
  startsOn: string;
  onStartsOnChange: (startsOn: string) => void;
  earliestStart: string;
  startsHint?: string;
  startsError?: string;
  endsOn?: string;
};

const CustomPackagePicker = ({
  packages,
  packageId,
  onPackageChange,
  lastPackageId,
  startsOn,
  onStartsOnChange,
  earliestStart,
  startsHint,
  startsError,
  endsOn,
}: CustomPackagePickerProps) => {
  const id = useId();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p id={`${id}-label`} className="text-sm font-medium">
          Package
        </p>
        <RadioGroup aria-labelledby={`${id}-label`} value={packageId} onValueChange={onPackageChange} className="gap-3">
          {packages.map((option) => (
            <CustomChoiceCard
              key={option.id}
              id={`${id}-${option.id}`}
              value={option.id}
              title={option.name}
              description={`${option.length} ${option.length === 1 ? 'day' : 'days'}`}
              trailing={
                <span className="flex flex-col-reverse items-end gap-1 md:flex-row md:items-center md:gap-3">
                  {option.id === lastPackageId && (
                    <Badge variant="secondary" className="text-muted-foreground">
                      Same as last time
                    </Badge>
                  )}
                  {formatPeso(option.price)}
                </span>
              }
            />
          ))}
        </RadioGroup>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <CustomField id={`${id}-starts`} label="Starts" hint={startsHint} error={startsError}>
          <Input
            type="date"
            name="starts_on"
            min={earliestStart}
            value={startsOn}
            onChange={(event) => onStartsOnChange(event.target.value)}
          />
        </CustomField>
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">Ends</p>
          <p aria-live="polite" className="text-sm font-semibold">
            {endsOn ? formatDate(endsOn, { month: 'long', day: 'numeric', year: 'numeric' }) : '—'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CustomPackagePicker;
