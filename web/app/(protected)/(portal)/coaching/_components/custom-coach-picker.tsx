'use client';

import CustomInitials from '@/components/custom/custom-initials';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { Coach } from '@/types/coaching';

type CustomCoachPickerProps = {
  coaches: Coach[];
  selectedId: string;
  onSelect: (id: string) => void;
};

const CustomCoachPicker = ({ coaches, selectedId, onSelect }: CustomCoachPickerProps) => (
  <section className="flex flex-col gap-3">
    <h2 id="coach-label" className="text-sm font-medium">
      Coach
    </h2>
    <RadioGroup
      aria-labelledby="coach-label"
      value={selectedId}
      onValueChange={onSelect}
      className="grid-cols-1 gap-2 md:grid-cols-2"
    >
      {coaches.map((coach) => (
        <label
          key={coach.id}
          htmlFor={coach.id}
          className="flex min-w-0 cursor-pointer items-center gap-4 rounded-xl border-2 border-transparent bg-muted p-4 text-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-background"
        >
          <span className="sr-only">
            <RadioGroupItem id={coach.id} value={coach.id} />
          </span>
          <CustomInitials name={coach.name} size="lg" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-medium">{coach.name}</span>
            {coach.specialty && <span className="text-muted-foreground">{coach.specialty}</span>}
          </span>
        </label>
      ))}
    </RadioGroup>
  </section>
);

export default CustomCoachPicker;
