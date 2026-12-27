'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CalendarDays, ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { formatWeekRange, getWeekStart, toDateString, toLocalDate } from '@/lib/coaching-dates';
import { addDays } from '@/lib/format';

type CustomWeekPickerProps = {
  weekStart: string;
  today: string;
};

const getWeekHref = (week: string) => `/schedule?week=${week}`;

const createWeekLink = (label: string, href: string, icon: LucideIcon) => ({ label, href, icon });

const CustomWeekPicker = ({ weekStart, today }: CustomWeekPickerProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const previous = createWeekLink('Previous week', getWeekHref(addDays(weekStart, -7)), ChevronLeft);
  const next = createWeekLink('Next week', getWeekHref(addDays(weekStart, 7)), ChevronRight);

  const handleSelect = (day: Date) => {
    setIsOpen(false);
    router.push(getWeekHref(getWeekStart(toDateString(day))), { scroll: false });
  };

  const renderLink = ({ label, href, icon: Icon }: typeof previous) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button asChild variant="secondary" size="icon-lg">
          <Link href={href} scroll={false} aria-label={label}>
            <Icon aria-hidden="true" />
          </Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );

  return (
    <>
      {renderLink(previous)}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="secondary" className="max-md:flex-1">
            <CalendarDays aria-hidden="true" />
            <span className="sr-only">Pick a week, showing</span>
            {formatWeekRange(weekStart)}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-auto">
          <Calendar
            mode="range"
            weekStartsOn={1}
            today={toLocalDate(today)}
            defaultMonth={toLocalDate(weekStart)}
            selected={{ from: toLocalDate(weekStart), to: toLocalDate(addDays(weekStart, 6)) }}
            onSelect={(_range, day) => handleSelect(day)}
            className="[--cell-size:--spacing(11)]"
          />
        </PopoverContent>
      </Popover>
      {renderLink(next)}
    </>
  );
};

export default CustomWeekPicker;
