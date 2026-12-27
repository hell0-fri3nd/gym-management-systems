'use client';

import { Bell } from 'lucide-react';
import { toast } from 'sonner';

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
import { formatDate, formatPhone } from '@/lib/format';
import type { Member } from '@/types/member';

type CustomSendReminderProps = {
  member: Member;
};

const CustomSendReminder = ({ member }: CustomSendReminderProps) => {
  const contactNumber = formatPhone(member.contact_number);
  const endDate = formatDate(member.ends_on, { month: 'long', day: 'numeric' });

  const handleSend = () => {
    toast.success('Reminder sent', { description: `${member.full_name}, ${contactNumber}.` });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="secondary" className="flex-1 md:flex-none">
          <Bell aria-hidden="true" />
          Send reminder
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Send {member.full_name} a reminder?</AlertDialogTitle>
          <AlertDialogDescription>
            A text goes to {contactNumber} now. It says the membership {member.days_left < 0 ? 'ended' : 'ends'} on{' '}
            {endDate}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleSend}>Send reminder</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CustomSendReminder;
