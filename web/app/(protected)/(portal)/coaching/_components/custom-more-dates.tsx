'use client';

import { useState } from 'react';
import { CalendarDays } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { toDateString, toLocalDate } from '@/lib/coaching-dates';

type CustomMoreDatesProps = {
  selectedDate: string;
  today: string;
  onSelect: (date: string) => void;
};

const CustomMoreDates = ({ selectedDate, today, onSelect }: CustomMoreDatesProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const firstDay = toLocalDate(today);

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
          today={firstDay}
          defaultMonth={toLocalDate(selectedDate)}
          selected={toLocalDate(selectedDate)}
          disabled={{ before: firstDay }}
          onSelect={handleSelect}
          className="[--cell-size:--spacing(11)]"
        />
      </PopoverContent>
    </Popover>
  );
};

export default CustomMoreDates;
