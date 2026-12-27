'use client';

import { useId } from 'react';
import { Banknote, Smartphone } from 'lucide-react';

import CustomChoiceCard from '@/components/custom/custom-choice-card';
import { RadioGroup } from '@/components/ui/radio-group';
import { type PaymentMethod, paymentMethodSchema } from '@/types/payment-method';

type CustomPaymentMethodProps = {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
};

const CustomPaymentMethod = ({ value, onChange }: CustomPaymentMethodProps) => {
  const id = useId();

  return (
    <div className="flex flex-col gap-2">
      <p id={`${id}-label`} className="text-sm font-medium">
        Paid with
      </p>
      <RadioGroup
        aria-labelledby={`${id}-label`}
        value={value}
        onValueChange={(next) => onChange(paymentMethodSchema.parse(next))}
        className="grid grid-cols-2 gap-3"
      >
        <CustomChoiceCard id={`${id}-cash`} value="cash" title="Cash" icon={Banknote} />
        <CustomChoiceCard id={`${id}-gcash`} value="gcash" title="GCash" icon={Smartphone} />
      </RadioGroup>
    </div>
  );
};

export default CustomPaymentMethod;
