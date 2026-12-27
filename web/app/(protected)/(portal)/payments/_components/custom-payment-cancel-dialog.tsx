'use client';

import { type FormEvent, useState } from 'react';
import { Lock } from 'lucide-react';
import { z } from 'zod';

import CustomField from '@/components/custom/custom-field';
import CustomPasswordInput from '@/components/custom/custom-password-input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { getFieldErrors, requiredTextSchema } from '@/lib/validation';
import type { Payment } from '@/types/payment';

import { describeCancel } from '../_lib/payment-format';

type CustomPaymentCancelDialogProps = {
  payment: Payment;
  onConfirm: (reason: string) => void;
  onClose: () => void;
};

const cancelPaymentSchema = z.object({
  reason: requiredTextSchema('Say why this payment is cancelled.'),
  admin_password: z.string().min(1, "Enter the Admin's password."),
});

const CustomPaymentCancelDialog = ({ payment, onConfirm, onClose }: CustomPaymentCancelDialogProps) => {
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = cancelPaymentSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));

    if (!parsed.success) {
      setErrors(getFieldErrors(parsed.error));
      return;
    }

    onConfirm(parsed.data.reason);
  };

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-h-dvh gap-6 overflow-y-auto p-6 sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Cancel this payment?</DialogTitle>
          <DialogDescription>{describeCancel(payment)}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
          <CustomField id="cancel-reason" label="Reason" error={errors.reason}>
            <Textarea name="reason" rows={3} onChange={() => setErrors({ ...errors, reason: undefined })} />
          </CustomField>
          <div className="flex flex-col gap-2">
            <Label htmlFor="cancel-password">
              <Lock aria-hidden="true" className="size-4" />
              Admin password
            </Label>
            <CustomPasswordInput
              id="cancel-password"
              name="admin_password"
              autoComplete="off"
              aria-invalid={errors.admin_password ? true : undefined}
              aria-describedby="cancel-password-message"
              onChange={() => setErrors({ ...errors, admin_password: undefined })}
            />
            <p
              id="cancel-password-message"
              className={cn('text-xs text-muted-foreground', errors.admin_password && 'text-destructive')}
            >
              {errors.admin_password ?? 'Only the Admin can cancel a payment. Ask them to type it here.'}
            </p>
          </div>
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
            <Button variant="secondary" onClick={onClose} type="button">
              Keep payment
            </Button>
            <Button variant="destructive" type="submit">
              Cancel payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CustomPaymentCancelDialog;
