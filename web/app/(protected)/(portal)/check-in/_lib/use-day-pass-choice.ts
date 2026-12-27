import { useState } from 'react';

import type { DayPass } from '@/types/check-in';
import type { PaymentMethod } from '@/types/payment-method';

export type DayPassChoice = {
  dayPasses: DayPass[];
  dayPass: DayPass | undefined;
  method: PaymentMethod;
  onDayPassChange: (id: string) => void;
  onMethodChange: (method: PaymentMethod) => void;
};

export const useDayPassChoice = (dayPasses: DayPass[]): DayPassChoice => {
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('cash');

  return {
    dayPasses,
    dayPass: dayPasses.find(({ id }) => id === chosenId) ?? dayPasses.at(0),
    method,
    onDayPassChange: setChosenId,
    onMethodChange: setMethod,
  };
};
