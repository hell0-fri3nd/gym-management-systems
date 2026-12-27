'use client';

import { type SubmitEvent, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { cancelPayment } from '@/actions/payment';
import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { formatPeso } from '@/lib/format';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure } from '@/types/action';
import type { PackageKind } from '@/types/package';
import { type Payment, paymentCancelSchema } from '@/types/payment';

import { describeCancel, getPersonName } from '../_lib/payment-format';
import CustomPaymentPasswordField from './custom-payment-password-field';

type CustomPaymentCancelDialogProps = {
  payment: Payment;
  kind?: PackageKind;
  isAdmin: boolean;
  onClose: () => void;
};

const CustomPaymentCancelDialog = ({ payment, kind, isAdmin, onClose }: CustomPaymentCancelDialogProps) => {
  const [errors, setErrors] = useState<ActionFailure['fieldErrors']>({});
  const [message, setMessage] = useState<string>();
  const [isCancelling, startCancelling] = useTransition();

  const clearError = (field: string) => {
    setErrors({ ...errors, [field]: undefined });
    setMessage(undefined);
  };

  const save = async (formData: FormData) => {
    const failure = await cancelPayment(payment.id, formData);

    if (failure) {
      setErrors(failure.fieldErrors);
      setMessage(failure.error);
      return;
    }

    onClose();
    toast.success('Payment cancelled', {
      description: `${formatPeso(payment.amount)} from ${getPersonName(payment)} is no longer counted.`,
    });
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isCancelling) return;

    const formData = new FormData(event.currentTarget);
    const parsed = paymentCancelSchema.safeParse(Object.fromEntries(formData));

    if (!parsed.success) {
      setErrors(getFieldErrors(parsed.error));
      return;
    }

    startCancelling(() => save(formData));
  };

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && !isCancelling && onClose()}>
      <DialogContent className="max-h-dvh gap-6 overflow-y-auto p-6 sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Cancel this payment?</DialogTitle>
          <DialogDescription>{describeCancel(payment, kind)}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
          <CustomField id="cancel-reason" label="Reason" error={errors?.reason}>
            <Textarea name="reason" rows={3} onChange={() => clearError('reason')} />
          </CustomField>
          <CustomPaymentPasswordField
            isAdmin={isAdmin}
            error={errors?.password}
            onChange={() => clearError('password')}
          />
          {message && <CustomFormMessage message={message} />}
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
            <Button variant="secondary" onClick={onClose} type="button" disabled={isCancelling}>
              Keep payment
            </Button>
            <Button variant="destructive" type="submit" disabled={isCancelling}>
              {isCancelling ? 'Cancelling…' : 'Cancel payment'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CustomPaymentCancelDialog;
