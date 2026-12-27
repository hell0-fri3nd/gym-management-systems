import { formatHour } from '@/lib/report-copy';
import { cn } from '@/lib/utils';
import type { BusyHour } from '@/types/report';

import { formatAverage } from '../_lib/busy-hours';

type CustomBusyGridProps = {
  hours: number[];
  weekdays: { weekday: number; label: string; averages: number[] }[];
  busiest: BusyHour;
};

const NOON = 12;
const MAX_LABELLED_HOURS = 12;
const LABEL_STEP = 3;

const CustomBusyGrid = ({ hours, weekdays, busiest }: CustomBusyGridProps) => {
  const labelStep = hours.length > MAX_LABELLED_HOURS ? LABEL_STEP : 1;

  return (
    <table className="w-full table-fixed border-separate border-spacing-0.5 text-xs text-muted-foreground md:border-spacing-1">
      <caption className="sr-only">Average check-ins by weekday and hour</caption>
      <thead>
        <tr>
          <td className="w-8 md:w-11" />
          {hours.map((hour, index) => (
            <th key={hour} scope="col" className="pb-1 font-normal">
              <span aria-hidden="true" className="flex justify-center whitespace-nowrap">
                {index % labelStep === 0 && (index === 0 || hour === NOON ? formatHour(hour) : hour % NOON || NOON)}
              </span>
              <span className="sr-only">{formatHour(hour)}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weekdays.map(({ weekday, label, averages }) => (
          <tr key={weekday}>
            <th scope="row" className="text-left font-normal">{label}</th>
            {averages.map((average, index) => {
              const isPeak = weekday === busiest.weekday && hours[index] === busiest.hour;

              return (
                <td key={hours[index]} className="p-0">
                  <span className="sr-only">{formatAverage(average)}</span>
                  <div
                    aria-hidden="true"
                    title={`${label}, ${formatHour(hours[index])}: about ${formatAverage(average)} check-ins`}
                    className={cn('h-8 rounded-md', isPeak ? 'bg-chart-1' : 'bg-foreground')}
                    style={isPeak ? undefined : { opacity: 0.1 + (0.6 * average) / busiest.average_check_ins }}
                  />
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default CustomBusyGrid;
