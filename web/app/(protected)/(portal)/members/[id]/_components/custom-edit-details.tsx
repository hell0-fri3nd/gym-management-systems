'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { Member, MemberDetails } from '@/types/member';

import CustomEditDetailsForm from './custom-edit-details-form';

type CustomEditDetailsProps = {
  member: Member;
  onSave: (details: MemberDetails) => void;
};

const CustomEditDetails = ({ member, onSave }: CustomEditDetailsProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSave = (details: MemberDetails) => {
    onSave(details);
    setIsOpen(false);
    toast.success('Details saved', { description: `${details.full_name}. Saved with your name.` });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" className="flex-1 md:flex-none">
          <Pencil aria-hidden="true" />
          Edit details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-dvh overflow-y-auto sm:max-w-xl md:p-6">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Edit {member.full_name.split(' ').at(0)}&apos;s details</DialogTitle>
          <DialogDescription className="sr-only">Changes are saved with your name.</DialogDescription>
        </DialogHeader>
        <CustomEditDetailsForm member={member} onSave={handleSave} />
      </DialogContent>
    </Dialog>
  );
};

export default CustomEditDetails;
