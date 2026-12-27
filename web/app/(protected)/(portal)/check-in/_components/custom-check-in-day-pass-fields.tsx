import { useId } from 'react';

import CustomChoiceCard from '@/components/custom/custom-choice-card';
import CustomPaymentMethod from '@/components/custom/custom-payment-method';
import { RadioGroup } from '@/components/ui/radio-group';
import { formatPeso } from '@/lib/format';

import type { DayPassChoice } from '../_lib/use-day-pass-choice';

type CustomCheckInDayPassFieldsProps = {
  choice: DayPassChoice;
};

const CustomCheckInDayPassFields = ({ choice }: CustomCheckInDayPassFieldsProps) => {
  const id = useId();
  const { dayPasses, dayPass, method, onDayPassChange, onMethodChange } = choice;

  if (!dayPass) {
    return (
      <p className="rounded-xl bg-muted p-4 text-sm">
        No day pass is on sale. An Admin can put one on sale in Packages.
      </p>
    );
  }

  return (
    <>
      {dayPasses.length === 1 ? (
        <p className="flex justify-between gap-4 rounded-xl bg-muted p-4 text-sm font-medium">
          <span>{dayPass.name}</span>
          <span className="font-semibold tabular-nums">{formatPeso(dayPass.price)}</span>
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <p id={`${id}-label`} className="text-sm font-medium">
            Day pass
          </p>
          <RadioGroup
            aria-labelledby={`${id}-label`}
            value={dayPass.id}
            onValueChange={onDayPassChange}
            className="grid grid-cols-1 gap-3"
          >
            {dayPasses.map((option) => (
              <CustomChoiceCard
                key={option.id}
                id={`${id}-${option.id}`}
                value={option.id}
                title={option.name}
                trailing={formatPeso(option.price)}
              />
            ))}
          </RadioGroup>
        </div>
      )}
      <CustomPaymentMethod value={method} onChange={onMethodChange} />
    </>
  );
};

export default CustomCheckInDayPassFields;
