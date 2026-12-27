'use client';

import { useState } from 'react';
import { UserX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { Coach } from '@/types/coaching';
import type { MemberPack } from '@/types/member';

import CustomChangeCoachForm from './custom-change-coach-form';

type CustomChangeCoachProps = {
  pack: Pick<MemberPack, 'id' | 'package_name' | 'coach_user_id' | 'coach_name'>;
  coaches: Coach[];
};

const CustomChangeCoach = ({ pack, coaches }: CustomChangeCoachProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const otherCoaches = coaches.filter(({ id }) => id !== pack.coach_user_id);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="max-lg:bg-secondary"
          aria-label={`Change coach of ${pack.package_name}`}
        >
          Change coach
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-cols-1 gap-6 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="pr-8 text-lg font-semibold wrap-anywhere">
            Change the coach of {pack.package_name}
          </DialogTitle>
          <DialogDescription>
            New sessions are booked with the new coach. Sessions already booked stay with{' '}
            {pack.coach_name ?? 'the coach they were booked with'}.
          </DialogDescription>
        </DialogHeader>
        {otherCoaches.length > 0 ? (
          <CustomChangeCoachForm pack={pack} coaches={otherCoaches} onChanged={() => setIsOpen(false)} />
        ) : (
          <CustomEmptyState
            icon={UserX}
            title="No other active coaches"
            hint="Add a coach in Staff accounts, then change it here."
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CustomChangeCoach;
