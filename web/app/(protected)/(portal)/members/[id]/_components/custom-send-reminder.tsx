'use client';

import { type MouseEvent, useState, useTransition } from 'react';
import { Bell } from 'lucide-react';

import { remindMember } from '@/actions/member';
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
import { formatPhone } from '@/lib/format';

import { formatFullDate } from '../../_lib/format-date';
import { showReminderResult } from '../_lib/reminder-result';

type CustomSendReminderProps = {
  memberId: string;
  name: string;
  contactNumber: string;
  endsOn?: string;
  today: string;
};

const CustomSendReminder = ({ memberId, name, contactNumber, endsOn, today }: CustomSendReminderProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [isSending, startSending] = useTransition();

  const handleOpenChange = (nextIsOpen: boolean) => {
    setError(undefined);
    setIsOpen(nextIsOpen);
  };

  const handleSend = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setError(undefined);
    startSending(async () => {
      const result = await remindMember(memberId);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setIsOpen(false);
      showReminderResult(name, result.data);
    });
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button variant="secondary" className="flex-1 md:flex-none">
          <Bell aria-hidden="true" />
          Send reminder
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Send {name} a reminder?</AlertDialogTitle>
          <AlertDialogDescription>
            It goes out now, by every way turned on in the reminder settings. Texts go to {formatPhone(contactNumber)}.
            {endsOn && ` It says the membership ${endsOn < today ? 'ended' : 'ends'} on ${formatFullDate(endsOn)}.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <CustomFormMessage message={error} />}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSending}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={isSending} onClick={handleSend}>
            {isSending ? 'Sending…' : 'Send reminder'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CustomSendReminder;
