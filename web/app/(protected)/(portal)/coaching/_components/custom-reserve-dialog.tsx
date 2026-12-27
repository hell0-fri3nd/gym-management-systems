'use client';

import { type ReactNode, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { reserveSession } from '@/actions/coaching';
import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { formatShortWhen, formatWhen } from '@/lib/coaching-dates';
import { canReturnSession, type TimeSlot } from '@/lib/coaching-slots';
import type { Coach } from '@/types/coaching';

import { getSessionType, type PackSummary } from '../_lib/booking';

type CustomReserveDialogProps = {
  coach: Coach;
  packs: PackSummary[];
  slot: TimeSlot;
  now: string;
  children: ReactNode;
};

const getBlockedReason = (coach: Coach, packs: PackSummary[]) => {
  const other = packs.find((pack) => pack.id);

  return other
    ? `Your sessions left are with ${other.coachName}. Ask the front desk for a pack with ${coach.name}.`
    : 'You have no sessions left. Buy more at the front desk, then reserve this time.';
};

const CustomReserveDialog = ({ coach, packs, slot, now, children }: CustomReserveDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();
  const pack = packs.find(({ coachId, id }) => coachId === coach.id && id);
  const type = getSessionType(coach);
  const policy = canReturnSession(slot, now)
    ? 'You can cancel up to 12 hours before and get the session back. After that it counts as used.'
    : 'This session starts in less than 12 hours. If you cancel it, it counts as used.';

  const handleOpenChange = (nextIsOpen: boolean) => {
    setIsOpen(nextIsOpen);
    setError(null);
  };

  const handleReserve = () =>
    startSaving(async () => {
      const failure = await reserveSession({
        coaching_pack_id: pack?.id,
        coach_user_id: coach.id,
        starts_at: slot.starts_at,
        type,
      });

      if (failure) {
        setError(failure.error);
        return;
      }

      setIsOpen(false);
      toast.success('Session booked', {
        description: `${formatShortWhen(slot.date, slot.start_time)} with ${coach.name}.`,
      });
    });

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-6 sm:max-w-md">
        <DialogTitle className="text-lg font-semibold">Reserve this session?</DialogTitle>
        <CustomDetailList
          items={[
            { label: 'Coach', value: coach.name },
            { label: 'When', value: formatWhen(slot.date, slot.start_time) },
            { label: 'Session', value: `${type}, ${slot.minutes} min` },
            { label: 'Uses', value: pack ? `1 of your ${pack.sessionsLeft} sessions` : 'No sessions left' },
          ]}
        />
        <DialogDescription className="rounded-xl bg-muted p-4 text-foreground">
          {pack ? policy : getBlockedReason(coach, packs)}
        </DialogDescription>
        {error && <CustomFormMessage message={error} />}
        <div className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button disabled={!pack || isSaving} onClick={handleReserve}>
            {isSaving ? 'Reserving…' : 'Reserve'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CustomReserveDialog;
