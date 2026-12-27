import CustomSection from '@/components/custom/custom-section';
import { cn } from '@/lib/utils';
import type { AttendanceMonth } from '@/types/report';

type CustomBusiestHoursProps = {
  attendance: AttendanceMonth;
};

const LEGEND_OPACITIES = [0.1, 0.3, 0.5, 0.7] as const;
const LABELS_WITH_MERIDIEM = ['8 AM', '12 PM'];

const getShortHour = (hour: string) => (LABELS_WITH_MERIDIEM.includes(hour) ? hour : hour.split(' ')[0]);

const CustomBusiestHours = ({ attendance }: CustomBusiestHoursProps) => {
  const { hours, weekdays, busiest_check_ins: busiest } = attendance;

  return (
    <CustomSection
      title="Busiest hours"
      action={
        <div className="flex items-center gap-2">
          Fewer
          <span aria-hidden="true" className="flex gap-1">
            {LEGEND_OPACITIES.map((opacity) => (
              <span key={opacity} className="h-3 w-4 rounded-xs bg-foreground" style={{ opacity }} />
            ))}
          </span>
          More
        </div>
      }
    >
      <table className="w-full table-fixed border-separate border-spacing-0.5 text-xs text-muted-foreground md:border-spacing-1">
        <caption className="sr-only">Average check-ins by weekday and hour</caption>
        <thead>
          <tr>
            <td className="w-8 md:w-11" />
            {hours.map((hour) => (
              <th key={hour} scope="col" className="pb-1 font-normal">
                <span aria-hidden="true" className="flex justify-center whitespace-nowrap">{getShortHour(hour)}</span>
                <span className="sr-only">{hour}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weekdays.map((weekday) => (
            <tr key={weekday.label}>
              <th scope="row" className="text-left font-normal">{weekday.label}</th>
              {weekday.averages.map((average, index) => {
                const isPeak = average === busiest;

                return (
                  <td key={hours[index]} className="p-0">
                    <span className="sr-only">{average}</span>
                    <div
                      aria-hidden="true"
                      title={`${weekday.label}, ${hours[index]}: about ${average} check-ins`}
                      className={cn('h-8 rounded-md', isPeak ? 'bg-chart-1' : 'bg-foreground')}
                      style={isPeak ? undefined : { opacity: 0.1 + (0.6 * average) / busiest }}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-muted-foreground">
        Average check-ins per hour over the last 4 weeks. Open 8 AM to 8 PM. Members see the same pattern as &quot;Peak
        hours&quot;, without numbers.
      </p>
    </CustomSection>
  );
};

export default CustomBusiestHours;
