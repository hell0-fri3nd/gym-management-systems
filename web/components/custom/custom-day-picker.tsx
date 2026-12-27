'use client';

import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { formatDay } from '@/lib/coaching-dates';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

type CustomDayPickerProps = {
  dates: string[];
  selectedDate: string;
  onSelect: (date: string) => void;
  children?: ReactNode;
};

const CustomDayPicker = ({ dates, selectedDate, onSelect, children }: CustomDayPickerProps) => (
  <div role="group" aria-label="Day" className={cn('gap-2', children ? 'flex flex-wrap' : 'grid grid-cols-7 max-sm:gap-1')}>
    {dates.map((date) => (
      <Button
        key={date}
        variant={date === selectedDate ? 'default' : 'outline'}
        aria-pressed={date === selectedDate}
        aria-label={formatDay(date)}
        className={cn('h-auto min-w-11 flex-col gap-0.5 py-2.5', !children && 'px-0!')}
        onClick={() => onSelect(date)}
      >
        <span className="text-xs font-normal">{formatDate(date, { weekday: 'short' })}</span>
        <span className="tabular-nums">{formatDate(date, { day: 'numeric' })}</span>
      </Button>
    ))}
    {children}
  </div>
);

export default CustomDayPicker;
