'use client';

import { useState } from 'react';
import { toast } from 'sonner';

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

import CustomPinChangeForm from './custom-pin-change-form';

const CustomPinSection = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSave = () => {
    setIsOpen(false);
    toast.success('PIN changed', { description: 'Use it the next time you sign in on the front desk tablet.' });
  };

  return (
    <CustomSection
      title="Front desk tablet PIN"
      description="For quick sign-in on the front desk tablet only. It locks after 5 wrong tries. Cancelling a payment or changing a price still needs the Admin's password."
    >
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="secondary" className="w-full md:w-fit">
            Change PIN
          </Button>
        </DialogTrigger>
        <DialogContent showCloseButton={false} className="gap-6 p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">Change your PIN</DialogTitle>
            <DialogDescription>It works on the front desk tablet only.</DialogDescription>
          </DialogHeader>
          <CustomPinChangeForm onSave={handleSave} onCancel={() => setIsOpen(false)} />
        </DialogContent>
      </Dialog>
    </CustomSection>
  );
};

export default CustomPinSection;
