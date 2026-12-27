'use client';

import type { ReactNode } from 'react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { formatWhen } from '@/lib/coaching-dates';
import { canReturnSession } from '@/lib/coaching-slots';
import type { BookableCoach, TimeSlot } from '@/types/coaching';

type CustomReserveDialogProps = {
  coach: BookableCoach;
  slot: TimeSlot;
  sessionsLeft: number;
  onReserve: () => void;
  children: ReactNode;
};

const getPolicy = (slot: TimeSlot, sessionsLeft: number) => {
  if (sessionsLeft === 0) return 'You have no sessions left. Buy more at the front desk, then reserve this time.';
  if (canReturnSession(slot)) {
    return 'You can cancel up to 12 hours before and get the session back. After that it counts as used.';
  }

  return 'This session starts in less than 12 hours. If you cancel it, it counts as used.';
};

const CustomReserveDialog = ({ coach, slot, sessionsLeft, onReserve, children }: CustomReserveDialogProps) => (
  <Dialog>
    <DialogTrigger asChild>{children}</DialogTrigger>
    <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-6 sm:max-w-md">
      <DialogTitle className="text-lg font-semibold">Reserve this session?</DialogTitle>
      <CustomDetailList
        items={[
          { label: 'Coach', value: coach.name },
          { label: 'When', value: formatWhen(slot.date, slot.start_time) },
          { label: 'Session', value: `${coach.session_type}, ${slot.minutes} min` },
          { label: 'Uses', value: sessionsLeft > 0 ? `1 of your ${sessionsLeft} sessions` : 'No sessions left' },
        ]}
      />
      <DialogDescription className="rounded-xl bg-muted p-4 text-foreground">
        {getPolicy(slot, sessionsLeft)}
      </DialogDescription>
      <div className="flex justify-end gap-2">
        <DialogClose asChild>
          <Button variant="secondary">Cancel</Button>
        </DialogClose>
        <DialogClose asChild>
          <Button disabled={sessionsLeft === 0} onClick={onReserve}>
            Reserve
          </Button>
        </DialogClose>
      </div>
    </DialogContent>
  </Dialog>
);

export default CustomReserveDialog;
