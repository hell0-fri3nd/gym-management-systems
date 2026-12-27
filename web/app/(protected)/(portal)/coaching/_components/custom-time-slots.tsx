'use client';

import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { formatTime } from '@/lib/coaching-dates';
import type { TimeSlot } from '@/lib/coaching-slots';

import type { BookingSlot } from '../_lib/booking';

type CustomTimeSlotsProps = {
  slots: BookingSlot[];
  renderOpen: (slot: TimeSlot, button: ReactNode) => ReactNode;
};

const CustomTimeSlots = ({ slots, renderOpen }: CustomTimeSlotsProps) => (
  <div className="flex flex-col gap-2">
    <ul className="flex flex-wrap gap-2">
      {slots.map((slot) => (
        <li key={slot.starts_at}>
          {slot.isTaken ? (
            <Button
              variant="secondary"
              disabled
              className="text-muted-foreground tabular-nums line-through disabled:opacity-100"
            >
              {formatTime(slot.start_time)}
              <span className="sr-only">, already taken</span>
            </Button>
          ) : (
            renderOpen(
              slot,
              <Button variant="outline" className="tabular-nums">
                {formatTime(slot.start_time)}
              </Button>,
            )
          )}
        </li>
      ))}
    </ul>
    {slots.some((slot) => slot.isTaken) && (
      <p className="text-xs text-muted-foreground">Crossed-out times are already taken.</p>
    )}
  </div>
);

export default CustomTimeSlots;
