'use client';

import { useSyncExternalStore } from 'react';

import CustomBarChart from '@/components/custom/custom-bar-chart';
import { cn } from '@/lib/utils';
import type { GymNow } from '@/types/account';

type CustomGymNowPanelProps = {
  gym: GymNow;
  className?: string;
};

const CLOCK_INTERVAL_MS = 1000;

const BUSY_LEVELS = [
  { min: 70, title: 'Busy right now' },
  { min: 35, title: 'Fairly busy right now' },
  { min: 0, title: 'Quiet right now' },
] as const;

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

const toTwelveHour = (hour: number) => hour % 12 || 12;

const formatHour = (hour: number) => `${toTwelveHour(hour)} ${hour < 12 ? 'AM' : 'PM'}`;

const describeGym = (gym: GymNow, hour: number | null) => {
  if (hour === null) return { title: 'The gym right now', hours: `The gym opens at ${formatHour(gym.opens_hour)}.` };

  if (hour < gym.opens_hour || hour >= gym.closes_hour) {
    return { title: 'Closed right now', hours: `The gym opens at ${formatHour(gym.opens_hour)}.` };
  }

  const level = gym.hours.find((item) => item.hour === hour)?.level ?? 0;
  const title = BUSY_LEVELS.find((item) => level >= item.min)?.title ?? 'Open right now';

  return { title, hours: `The gym closes at ${formatHour(gym.closes_hour)}.` };
};

const CustomGymNowPanel = ({ gym, className }: CustomGymNowPanelProps) => {
  const clock = useSyncExternalStore(subscribeToClock, getClock, getServerClock);
  const hour = clock === null ? null : Number(clock.slice(0, 2));
  const time = hour === null ? '' : `${toTwelveHour(hour)}:${clock?.slice(3)} ${hour < 12 ? 'AM' : 'PM'}`;
  const { title, hours } = describeGym(gym, hour);
  const peak = `It usually fills up from ${toTwelveHour(gym.peak_start_hour)} to ${formatHour(gym.peak_end_hour)}.`;
  const points = gym.hours.map((item) => ({
    label: formatHour(item.hour),
    value: item.level,
    isHighlighted: item.hour === hour,
  }));
  const axisHours = gym.hours.filter((_, index) => index % 4 === 0);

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
        {time ? `Live, ${time}` : 'Live'}
      </p>
      <h2 className="text-xl font-semibold tracking-tight md:mt-2 md:text-3xl lg:mt-0 lg:text-5xl">{title}</h2>
      <p className="hidden max-w-sm text-sm text-muted-foreground md:mt-3 md:block md:self-start">
        {hours} {peak}
      </p>
      <div className="col-span-full row-start-3 mt-4 flex min-w-0 flex-col gap-3 md:col-span-1 md:col-start-2 md:row-span-4 md:row-start-1 md:mt-0 lg:col-start-1 lg:row-span-1 lg:row-start-4 lg:mt-8">
        <CustomBarChart points={points} summary={`How busy the gym usually is, by hour. ${peak}`} className="h-14 md:h-42 lg:h-33" />
        <div aria-hidden="true" className="hidden justify-between text-xs text-muted-foreground md:flex">
          {axisHours.map((item) => (
            <span key={item.hour}>{formatHour(item.hour)}</span>
          ))}
        </div>
      </div>
      <p className="col-start-2 row-start-2 flex items-center gap-2 text-xs text-muted-foreground md:col-start-1 md:row-start-4 lg:row-start-5 lg:self-end">
        <span aria-hidden="true" className="size-2 rounded-xs bg-chart-1" />
        <span>
          This hour<span className="hidden lg:inline">. Sample data.</span>
        </span>
      </p>
    </section>
  );
};

export default CustomGymNowPanel;
