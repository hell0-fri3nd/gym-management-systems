import Link from 'next/link';
import { Clock } from 'lucide-react';

import CustomBarChart from '@/components/custom/custom-bar-chart';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { type GymBusyness, type PeakDay, type Weekday, WEEKDAYS } from '@/types/visit';

import CustomVisitBusyness from './custom-visit-busyness';

type CustomVisitPeakHoursProps = {
  peakDay: PeakDay;
  busyness: GymBusyness;
};

const WEEKDAY_NAMES = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
} as const satisfies Record<Weekday, string>;

const AXIS_LABELS = ['8 AM', '12 PM', '4 PM', '7 PM'];

const formatHour = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

const formatHourRange = (from: number, to: number) => {
  const isSamePeriod = from < 12 === to < 12;

  return `${isSamePeriod ? from % 12 || 12 : formatHour(from)} to ${formatHour(to)}`;
};

const CustomVisitPeakHours = ({ peakDay, busyness }: CustomVisitPeakHoursProps) => {
  const dayName = WEEKDAY_NAMES[peakDay.weekday];
  const busiest = `${dayName} is busiest at ${formatHour(peakDay.busiest_hour)}.`;
  const quietest = `Quietest on ${dayName}: ${formatHourRange(peakDay.quietest_from, peakDay.quietest_to)}.`;

  return (
    <CustomSection title="Peak hours" description={`How busy the gym usually is. ${busiest}`}>
      <CustomVisitBusyness busyness={busyness} />
      <nav aria-label="Day of the week" className="-m-1 overflow-x-auto p-1">
        <ul className="flex w-max gap-1.5 lg:grid lg:w-full lg:grid-cols-7">
          {WEEKDAYS.map((weekday) => {
            const isActive = weekday === peakDay.weekday;

            return (
              <li key={weekday} className="min-w-0">
                <Button asChild variant={isActive ? 'default' : 'outline'} className="w-full lg:px-0!">
                  <Link
                    href={`/visits?view=peak&day=${weekday}`}
                    scroll={false}
                    aria-label={WEEKDAY_NAMES[weekday]}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    {WEEKDAY_NAMES[weekday].slice(0, 3)}
                  </Link>
                </Button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="rounded-2xl bg-muted p-4">
        <CustomBarChart
          points={peakDay.hours.map(({ hour, level }) => ({
            label: formatHour(hour),
            value: level,
            isHighlighted: hour === peakDay.busiest_hour,
          }))}
          summary={`${busiest} ${quietest}`}
          axisLabels={AXIS_LABELS}
        />
      </div>
      <p className="flex items-center gap-3 text-sm text-muted-foreground">
        <Clock aria-hidden="true" className="size-4 shrink-0" />
        {quietest}
      </p>
    </CustomSection>
  );
};

export default CustomVisitPeakHours;
