'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar as CalendarIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { formatDate, SAMPLE_TODAY } from '@/lib/format';
import { formatMonthLabel } from '@/lib/report-copy';
import type { ReportFilters } from '@/types/report';

import { getReportHref } from '../_lib/report-url';

type CustomReportDatePickerProps = {
  filters: ReportFilters;
};

const MONTHS = [SAMPLE_TODAY, '2026-11-30', '2026-10-31'];

const toLocalDate = (date: string) => new Date(`${date}T00:00:00`);

const toIsoDate = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-');

const CustomReportDatePicker = ({ filters }: CustomReportDatePickerProps) => {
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
            today={toLocalDate(SAMPLE_TODAY)}
            defaultMonth={toLocalDate(filters.date)}
            selected={toLocalDate(filters.date)}
            disabled={{ after: toLocalDate(SAMPLE_TODAY) }}
            onSelect={handleSelect}
            className="[--cell-size:--spacing(11)]"
          />
        ) : (
          <ul className="flex flex-col gap-1">
            {MONTHS.map((month) => {
              const isCurrent = month.slice(0, 7) === filters.date.slice(0, 7);

              return (
                <li key={month}>
                  <Button asChild variant={isCurrent ? 'secondary' : 'ghost'} className="w-full justify-start">
                    <Link
                      href={getReportHref({ ...filters, date: month })}
                      scroll={false}
                      aria-current={isCurrent ? 'true' : undefined}
                      onClick={() => setIsOpen(false)}
                    >
                      {formatMonthLabel(month)}
                    </Link>
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default CustomReportDatePicker;
