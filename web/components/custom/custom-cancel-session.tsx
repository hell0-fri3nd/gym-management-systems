'use client';

import { type MouseEvent, type ReactNode, useState, useTransition } from 'react';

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

type CustomCancelSessionProps = {
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
  children: ReactNode;
};

const CustomCancelSession = ({ title, description, onConfirm, children }: CustomCancelSessionProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isCancelling, startCancelling] = useTransition();

  const handleConfirm = (event: MouseEvent) => {
    event.preventDefault();
    startCancelling(async () => {
      await onConfirm();
      setIsOpen(false);
    });
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="secondary" disabled={isCancelling}>
            Keep session
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={isCancelling} onClick={handleConfirm}>
            {isCancelling ? 'Cancelling…' : 'Cancel session'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CustomCancelSession;
