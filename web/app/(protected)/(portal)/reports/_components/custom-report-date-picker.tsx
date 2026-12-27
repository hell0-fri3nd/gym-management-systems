'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar as CalendarIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { formatDate } from '@/lib/format';
import { formatMonthLabel } from '@/lib/report-copy';
import type { ReportFilters } from '@/types/report';

import { getReportHref } from '../_lib/report-url';
import CustomReportMonths from './custom-report-months';

type CustomReportDatePickerProps = {
  filters: ReportFilters;
  today: string;
};

const toLocalDate = (date: string) => new Date(`${date}T00:00:00`);

const toIsoDate = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-');

const CustomReportDatePicker = ({ filters, today }: CustomReportDatePickerProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const isDay = filters.period === 'day';
  const label = isDay
    ? formatDate(filters.date, { month: 'short', day: 'numeric', year: 'numeric' })
    : formatMonthLabel(filters.date);

  const handleSelect = (date: Date | undefined) => {
    setIsOpen(false);
    if (date) router.push(getReportHref({ ...filters, date: toIsoDate(date) }), { scroll: false });
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="secondary" aria-label={`${isDay ? 'Day' : 'Month'}: ${label}`} className="max-md:flex-1">
          <CalendarIcon aria-hidden="true" />
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-2">
        {isDay ? (
          <Calendar
            mode="single"
            today={toLocalDate(today)}
            defaultMonth={toLocalDate(filters.date)}
            endMonth={toLocalDate(today)}
            selected={toLocalDate(filters.date)}
            disabled={{ after: toLocalDate(today) }}
            onSelect={handleSelect}
            className="[--cell-size:--spacing(11)]"
          />
        ) : (
          <CustomReportMonths filters={filters} today={today} onSelect={() => setIsOpen(false)} />
        )}
      </PopoverContent>
    </Popover>
  );
};

export default CustomReportDatePicker;
