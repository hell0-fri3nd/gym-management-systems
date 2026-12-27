'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import { formatMonthLabel } from '@/lib/report-copy';
import type { ReportFilters } from '@/types/report';

import { getReportHref } from '../_lib/report-url';

type CustomReportMonthsProps = {
  filters: ReportFilters;
  today: string;
  onSelect: () => void;
};

const MONTH_NUMBERS = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0'));

const CustomReportMonths = ({ filters, today, onSelect }: CustomReportMonthsProps) => {
  const [year, setYear] = useState(Number(filters.date.slice(0, 4)));
  const thisMonth = today.slice(0, 7);
  const months = MONTH_NUMBERS.map((month) => `${year}-${month}`);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="icon-lg" aria-label="Previous year" onClick={() => setYear(year - 1)}>
          <ChevronLeft aria-hidden="true" />
        </Button>
        <p aria-live="polite" className="text-sm font-medium tabular-nums">{year}</p>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Next year"
          disabled={year >= Number(today.slice(0, 4))}
          onClick={() => setYear(year + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
      <ul className="grid grid-cols-3 gap-1">
        {months.map((month) => {
          const isCurrent = month === filters.date.slice(0, 7);
          const date = month === thisMonth ? today : `${month}-01`;
          const label = formatDate(`${month}-01`, { month: 'short' });

          return (
            <li key={month}>
              {month > thisMonth ? (
                <Button variant="ghost" disabled className="w-full" aria-label={formatMonthLabel(date)}>
                  {label}
                </Button>
              ) : (
                <Button asChild variant={isCurrent ? 'secondary' : 'ghost'} className="w-full">
                  <Link
                    href={getReportHref({ ...filters, date })}
                    scroll={false}
                    aria-label={formatMonthLabel(date)}
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={onSelect}
                  >
                    {label}
                  </Link>
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default CustomReportMonths;
