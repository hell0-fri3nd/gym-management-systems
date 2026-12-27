'use client';

import { type ComponentProps, type MouseEvent, type ReactNode, useState, useTransition } from 'react';
import { unstable_rethrow } from 'next/navigation';
import { toast } from 'sonner';

import CustomFormMessage from '@/components/custom/custom-form-message';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { ActionFailure } from '@/types/action';

type CustomVisitConfirmProps = {
  icon: ReactNode;
  label: string;
  variant?: ComponentProps<typeof Button>['variant'];
  title: string;
  description: string;
  keepLabel: string;
  pendingLabel: string;
  done: { title: string; description: string };
  onConfirm: () => Promise<ActionFailure | null>;
};

const CustomVisitConfirm = ({
  icon,
  label,
  variant,
  title,
  description,
  keepLabel,
  pendingLabel,
  done,
  onConfirm,
}: CustomVisitConfirmProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [isSending, startSending] = useTransition();

  const handleOpenChange = (nextIsOpen: boolean) => {
    setError(undefined);
    setIsOpen(nextIsOpen);
  };

  const handleConfirm = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setError(undefined);
    startSending(async () => {
      try {
        const failure = await onConfirm();

        if (failure) {
          setError(failure.error);
          return;
        }

        setIsOpen(false);
        toast.success(done.title, { description: done.description });
      } catch (cause) {
        unstable_rethrow(cause);
        setError('No answer. Check your connection, then try again.');
      }
    });
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button variant={variant}>
          {icon}
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {error && <CustomFormMessage message={error} />}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSending}>{keepLabel}</AlertDialogCancel>
          <AlertDialogAction disabled={isSending} onClick={handleConfirm}>
            {isSending ? pendingLabel : label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CustomVisitConfirm;
