'use client';

import { useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { removeAvailability } from '@/actions/coaching';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { formatAvailableTime } from '@/lib/coaching-availability';
import type { AvailableTime } from '@/types/coaching';

type CustomAvailabilityListProps = {
  availabilities: AvailableTime[];
};

const getTimeLabel = (time: AvailableTime) => {
  const label = formatAvailableTime(time);

  return `${label.charAt(0).toUpperCase()}${label.slice(1)}`;
};

const CustomAvailabilityList = ({ availabilities }: CustomAvailabilityListProps) => {
  const [isRemoving, startRemoving] = useTransition();

  const handleRemove = (time: AvailableTime) =>
    startRemoving(async () => {
      const failure = await removeAvailability(time);

      if (failure) {
        toast.error("Couldn't remove these times", { description: failure.error, duration: Infinity });
        return;
      }

      toast.success('Available times removed', { description: `${getTimeLabel(time)}. Booked sessions stay.` });
    });

  return (
    <section className="flex flex-col gap-2 border-t pt-4">
      <h3 className="text-sm font-medium">Your times now</h3>
      <ul className="divide-y text-sm">
        {availabilities.map((time) => (
          <li
            key={`${time.weekday}-${time.available_date}-${time.start_time}`}
            className="flex items-center justify-between gap-4 py-2"
          >
            <span>
              {getTimeLabel(time)}, {time.session_minutes} min each
            </span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${formatAvailableTime(time)}`}
                  disabled={isRemoving}
                  onClick={() => handleRemove(time)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Remove these times</TooltipContent>
            </Tooltip>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default CustomAvailabilityList;
