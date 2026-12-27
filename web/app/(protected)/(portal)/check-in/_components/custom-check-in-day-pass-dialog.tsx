'use client';

import { useState } from 'react';

import CustomPaymentMethod from '@/components/custom/custom-payment-method';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { PaymentMethod } from '@/types/payment-method';

type CustomCheckInDayPassDialogProps = {
  name: string;
  dayPassPrice: string;
  onConfirm: (method: PaymentMethod) => void;
  onClose: () => void;
};

const CustomCheckInDayPassDialog = ({ name, dayPassPrice, onConfirm, onClose }: CustomCheckInDayPassDialogProps) => {
  const [method, setMethod] = useState<PaymentMethod>('cash');

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="gap-6 p-6 sm:max-w-md **:data-[slot=button]:min-h-11! **:data-[slot=dialog-close]:size-11">
        <DialogHeader>
          <DialogTitle className="pr-10 text-lg font-semibold">Day pass for {name}</DialogTitle>
          <DialogDescription>
            {dayPassPrice}. Only the Admin can cancel a payment, so check how it was paid.
          </DialogDescription>
        </DialogHeader>
        <CustomPaymentMethod value={method} onChange={setMethod} />
        <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
          <Button variant="secondary" onClick={onClose}>
            Back
          </Button>
          <Button onClick={() => onConfirm(method)}>Record {dayPassPrice} and check in</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CustomCheckInDayPassDialog;
