'use client';

import { useState } from 'react';
import { CalendarDays } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { toDateString, toLocalDate } from '@/lib/coaching-dates';
import { SAMPLE_TODAY } from '@/lib/format';

type CustomMoreDatesProps = {
  selectedDate: string;
  onSelect: (date: string) => void;
};

const CustomMoreDates = ({ selectedDate, onSelect }: CustomMoreDatesProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const today = toLocalDate(SAMPLE_TODAY);

  const handleSelect = (day: Date) => {
    setIsOpen(false);
    onSelect(toDateString(day));
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="h-auto py-2.5">
          <CalendarDays aria-hidden="true" />
          More dates
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto">
        <Calendar
          mode="single"
          required
          weekStartsOn={1}
          today={today}
          defaultMonth={toLocalDate(selectedDate)}
          selected={toLocalDate(selectedDate)}
          disabled={{ before: today }}
          onSelect={handleSelect}
          className="[--cell-size:--spacing(11)]"
        />
      </PopoverContent>
    </Popover>
  );
};

export default CustomMoreDates;
