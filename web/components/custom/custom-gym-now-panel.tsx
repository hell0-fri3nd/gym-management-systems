'use client';

import { useSyncExternalStore } from 'react';

import CustomBarChart from '@/components/custom/custom-bar-chart';
import { formatClock, formatHour } from '@/lib/gym-hours';
import { createGymNowBars, describeGymNow, GYM_NOW_MAX_LEVEL } from '@/lib/gym-now';
import { cn } from '@/lib/utils';
import type { GymStatus, WeekdayPeak } from '@/types/gym-status';

type CustomGymNowPanelProps = {
  status: GymStatus | null;
  peak: WeekdayPeak | null;
  className?: string;
};

const CLOCK_INTERVAL_MS = 1000;
const AXIS_STEP = 4;

const manilaClock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Manila',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const subscribeToClock = (onChange: () => void) => {
  const timer = setInterval(onChange, CLOCK_INTERVAL_MS);

  return () => clearInterval(timer);
};

const getClock = () => manilaClock.format(new Date());

const getServerClock = () => null;

const CustomGymNowPanel = ({ status, peak, className }: CustomGymNowPanelProps) => {
  const clock = useSyncExternalStore(subscribeToClock, getClock, getServerClock);
  const { title, hours } = describeGymNow(status, clock);
  const busiestHour = peak?.busiest_hour ?? null;
  const bars = createGymNowBars(status);
  const hasCheckIns = status?.last_24_hours.some(({ level }) => level > 0) ?? false;
  const legend = hasCheckIns ? 'This hour' : 'No check-ins in the last 24 hours';
  const chartNote = hasCheckIns ? 'The last bar is this hour' : legend;
  const summary = busiestHour === null ? '' : `It is usually busiest at ${formatHour(busiestHour)} today.`;
  const points = bars.map((bar) => ({
    label: formatHour(bar.hour),
    value: bar.level,
    isHighlighted: bar.isNow,
  }));

  return (
    <section
      aria-label="The gym right now"
      className={cn(
        'dark grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 rounded-2xl bg-card p-5 text-foreground md:grid-cols-2 md:grid-rows-[auto_auto_1fr_auto] md:gap-x-12 md:p-9 lg:grid-cols-1 lg:grid-rows-[1fr_auto_auto_auto_1fr] lg:p-11',
        className,
      )}
    >
      <p className="col-span-full flex items-center gap-2 text-xs text-muted-foreground tabular-nums md:col-span-1 md:text-sm lg:self-start">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-active" />
        {clock ? `Live, ${formatClock(clock)}` : 'Live'}
      </p>
      <h2 className="text-xl font-semibold tracking-tight md:mt-2 md:text-3xl lg:mt-0 lg:text-5xl">{title}</h2>
      <p className="hidden max-w-sm text-sm text-muted-foreground md:mt-3 md:block md:self-start">
        {hours} {summary}
      </p>
      {bars.length > 0 && (
        <>
          <div className="col-span-full row-start-3 mt-4 flex min-w-0 flex-col gap-3 md:col-span-1 md:col-start-2 md:row-span-4 md:row-start-1 md:mt-0 lg:col-start-1 lg:row-span-1 lg:row-start-4 lg:mt-8">
            <CustomBarChart
              points={points}
              summary={`How busy the gym was in the last 24 hours, by hour. ${chartNote}. ${summary}`}
              maxValue={GYM_NOW_MAX_LEVEL}
              className="h-14 md:h-42 lg:h-33"
            />
            <div aria-hidden="true" className="hidden text-xs text-muted-foreground md:flex">
              {bars.map(({ hour }, index) => (
                <span key={hour} className="flex w-0 flex-1 justify-center whitespace-nowrap">
                  {(bars.length - 1 - index) % AXIS_STEP === 0 && formatHour(hour)}
                </span>
              ))}
            </div>
          </div>
          <p className="col-start-2 row-start-2 flex items-center gap-2 text-xs text-muted-foreground md:col-start-1 md:row-start-4 lg:row-start-5 lg:self-end">
            <span aria-hidden="true" className={cn('size-2 rounded-xs', hasCheckIns ? 'bg-chart-1' : 'bg-chart-2')} />
            {legend}
          </p>
        </>
      )}
    </section>
  );
};

export default CustomGymNowPanel;
