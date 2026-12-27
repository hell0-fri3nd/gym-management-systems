'use client';

import { UsersRound } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { formatWhen } from '@/lib/coaching-dates';
import type { TimeSlot } from '@/lib/coaching-slots';
import type { CoachClient } from '@/types/coaching';

import CustomAddSessionForm from './custom-add-session-form';

type CustomAddSessionDialogProps = {
  coachId: string;
  slot: TimeSlot | null;
  clients: CoachClient[];
  onClose: () => void;
};

const CustomAddSessionDialog = ({ coachId, slot, clients, onClose }: CustomAddSessionDialogProps) => (
  <Dialog open={slot !== null} onOpenChange={onClose}>
    {slot && (
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-6 sm:max-w-md">
        <div className="flex flex-col gap-1">
          <DialogTitle className="text-lg font-semibold">Add a session</DialogTitle>
          <DialogDescription>
            {formatWhen(slot.date, slot.start_time)}, {slot.minutes} min
          </DialogDescription>
        </div>
        {clients.length === 0 ? (
          <CustomEmptyState
            icon={UsersRound}
            title="No clients yet"
            hint="A member becomes your client when they buy a coaching pack with you at the front desk."
            action={
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
            }
          />
        ) : (
          <CustomAddSessionForm coachId={coachId} slot={slot} clients={clients} onClose={onClose} />
        )}
      </DialogContent>
    )}
  </Dialog>
);

export default CustomAddSessionDialog;
