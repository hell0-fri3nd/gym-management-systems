'use client';

import { useState, useTransition } from 'react';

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
import { formatPeso } from '@/lib/format';
import type { ActionFailure } from '@/types/action';
import type { DayPass, DayPassSale } from '@/types/check-in';

import type { DayPassRequest } from '../_lib/check-in-result';
import { useDayPassChoice } from '../_lib/use-day-pass-choice';
import CustomCheckInDayPassFields from './custom-check-in-day-pass-fields';

type CustomCheckInDayPassDialogProps = {
  request: DayPassRequest;
  dayPasses: DayPass[];
  onConfirm: (request: DayPassRequest, sale: DayPassSale) => Promise<ActionFailure | null>;
  onClose: () => void;
};

const CustomCheckInDayPassDialog = ({ request, dayPasses, onConfirm, onClose }: CustomCheckInDayPassDialogProps) => {
  const choice = useDayPassChoice(dayPasses);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { dayPass, method } = choice;

  const handleConfirm = () =>
    startTransition(async () => {
      if (!dayPass) return;

      const failure = await onConfirm(request, { package_id: dayPass.id, method });

      if (failure) {
        setError(failure.error);
        return;
      }

      onClose();
    });

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && !isPending && onClose()}>
      <DialogContent className="gap-6 p-6 sm:max-w-md **:data-[slot=button]:min-h-11! **:data-[slot=dialog-close]:size-11">
        <DialogHeader>
          <DialogTitle className="pr-10 text-lg font-semibold">Day pass for {request.name}</DialogTitle>
          <DialogDescription>Only the Admin can cancel a payment, so check how it was paid.</DialogDescription>
        </DialogHeader>
        <CustomCheckInDayPassFields choice={choice} />
        {error && <CustomFormMessage message={error} />}
        <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
          <Button variant="secondary" disabled={isPending} onClick={onClose}>
            Back
          </Button>
          <Button disabled={isPending || !dayPass} onClick={handleConfirm}>
            {isPending ? 'Saving…' : `Record ${dayPass ? formatPeso(dayPass.price) : 'day pass'} and check in`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CustomCheckInDayPassDialog;
