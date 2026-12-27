'use client';

import { useState } from 'react';
import { Clock } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { AvailabilityForm } from '@/types/coaching';

import CustomAvailabilityForm from './custom-availability-form';

type CustomAvailabilityDialogProps = {
  onSave: (form: AvailabilityForm) => void;
};

const CustomAvailabilityDialog = ({ onSave }: CustomAvailabilityDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSave = (form: AvailabilityForm) => {
    setIsOpen(false);
    onSave(form);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="max-md:w-full">
          <Clock aria-hidden="true" />
          Set available times
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:max-w-md">
        <DialogTitle className="text-lg font-semibold">Set available times</DialogTitle>
        <DialogDescription className="sr-only">Choose the days and times members can book.</DialogDescription>
        <CustomAvailabilityForm onSave={handleSave} onCancel={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
};

export default CustomAvailabilityDialog;
