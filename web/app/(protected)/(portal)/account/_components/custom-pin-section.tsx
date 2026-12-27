'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { changePin } from '@/actions/pin';
import CustomPinForm from '@/components/custom/custom-pin-form';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

type CustomPinSectionProps = {
  hasPin: boolean;
};

const CustomPinSection = ({ hasPin }: CustomPinSectionProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const label = hasPin ? 'Change PIN' : 'Set PIN';

  const handleSubmit = async (formData: FormData) => {
    const failure = await changePin(formData);

    if (failure) return failure;

    setIsOpen(false);
    toast.success(hasPin ? 'PIN changed' : 'PIN set', { description: 'Use it when we ask who is using this device.' });
    return null;
  };

  return (
    <CustomSection
      title="PIN"
      description="Keeps you signed in on this device: we ask for it after 15 minutes. It locks after 5 wrong tries. It never replaces your password."
    >
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="secondary" className="w-full md:w-fit">
            {label}
          </Button>
        </DialogTrigger>
        <DialogContent showCloseButton={false} className="gap-6 p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">{hasPin ? 'Change your PIN' : 'Set your PIN'}</DialogTitle>
            <DialogDescription>Choose 6 digits only you know.</DialogDescription>
          </DialogHeader>
          <CustomPinForm
            submitLabel={label}
            hasPassword
            onSubmit={handleSubmit}
            secondaryAction={
              <Button type="button" variant="secondary" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
            }
          />
        </DialogContent>
      </Dialog>
    </CustomSection>
  );
};

export default CustomPinSection;
