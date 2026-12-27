'use client';

import { type FormEvent, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

import CustomCashReceived from '@/components/custom/custom-cash-received';
import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomPaymentMethod from '@/components/custom/custom-payment-method';
import { Button } from '@/components/ui/button';
import { formatPeso } from '@/lib/format';
import { createAmountReceivedSchema } from '@/types/member';
import type { Package } from '@/types/package';
import type { PaymentMethod } from '@/types/payment-method';

import { focusFirstError } from '../../_lib/focus-first-error';
import type { Receiver } from '../../_lib/receiver';

type CustomRegisterPaymentProps = {
  selectedPackage: Package;
  memberName: string;
  method: PaymentMethod;
  onMethodChange: (method: PaymentMethod) => void;
  amountReceived: string;
  onAmountReceivedChange: (amountReceived: string) => void;
  receiver: Receiver;
  error?: string;
  isSaving: boolean;
  onBack: () => void;
  onRecord: () => void;
};

const CustomRegisterPayment = ({
  selectedPackage,
  memberName,
  method,
  onMethodChange,
  amountReceived,
  onAmountReceivedChange,
  receiver,
  error,
  isSaving,
  onBack,
  onRecord,
}: CustomRegisterPaymentProps) => {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const { name, length, price } = selectedPackage;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (method === 'cash' && !createAmountReceivedSchema(price).safeParse(amountReceived).success) {
      focusFirstError(event.currentTarget, { amount_received: '' });
      return;
    }

    onRecord();
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Amount due</p>
        <p className="text-4xl font-semibold tracking-tight tabular-nums">{formatPeso(price)}</p>
        <p className="text-sm text-muted-foreground">
          {length === 1 ? name : `${name} membership`} for {memberName}
        </p>
      </div>
      <CustomPaymentMethod value={method} onChange={onMethodChange} />
      {method === 'cash' && (
        <CustomCashReceived
          total={price}
          value={amountReceived}
          onChange={onAmountReceivedChange}
          hasSubmitted={hasSubmitted}
        />
      )}
      <p className="text-sm text-muted-foreground">
        Received by {receiver.name}, {receiver.label.toLowerCase()}. A recorded payment can&apos;t be deleted. Only the
        Admin can cancel one, and must give a reason.
      </p>
      {error && <CustomFormMessage message={error} />}
      <div className="flex flex-col-reverse gap-2 md:flex-row">
        <Button type="button" variant="secondary" disabled={isSaving} onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
          Back
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Recording…' : 'Record payment and activate'}
        </Button>
      </div>
    </form>
  );
};

export default CustomRegisterPayment;
