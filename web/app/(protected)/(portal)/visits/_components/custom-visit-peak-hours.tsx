import { ChartColumn, Clock, TriangleAlert } from 'lucide-react';

import CustomBarChart from '@/components/custom/custom-bar-chart';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import { formatHour } from '@/lib/gym-hours';
import type { GymStatus } from '@/types/gym-status';

import { WEEKDAY_NAMES } from '../_lib/weekdays';
import CustomVisitBusyness from './custom-visit-busyness';
import CustomVisitDays from './custom-visit-days';

type CustomVisitPeakHoursProps = {
  status: GymStatus | null;
  day: number;
};

const AXIS_LABEL_COUNT = 4;

const pickAxisLabels = (labels: string[]) => {
  if (labels.length <= AXIS_LABEL_COUNT) return labels;

  const step = (labels.length - 1) / (AXIS_LABEL_COUNT - 1);

  return Array.from({ length: AXIS_LABEL_COUNT }, (_, index) => labels[Math.round(index * step)] ?? '');
};

const CustomVisitPeakHours = ({ status, day }: CustomVisitPeakHoursProps) => {
  if (!status) {
    return (
      <CustomSection title="Peak hours">
        <CustomEmptyState
          icon={TriangleAlert}
          title="Couldn’t load the peak hours"
          hint="Your visits are still here. Reload the page to try again."
        />
      </CustomSection>
    );
  }

  const dayName = WEEKDAY_NAMES[day - 1] ?? '';
  const peak = status.peak_hours.find(({ weekday }) => weekday === day);
  const hours = peak?.hours ?? [];
  const busiestHour = peak?.busiest_hour ?? null;
  const quietestHour = peak?.quietest_hour ?? null;
  const busiest = busiestHour === null ? '' : `${dayName} is busiest at ${formatHour(busiestHour)}.`;
  const quietest = quietestHour === null ? '' : `Quietest on ${dayName}: ${formatHour(quietestHour)}.`;
  const labels = hours.map(({ hour }) => formatHour(hour));

  return (
    <CustomSection title="Peak hours" description={`How busy the gym usually is. ${busiest}`.trim()}>
      {(status.busyness || status.opening_time) && <CustomVisitBusyness busyness={status.busyness} />}
      <CustomVisitDays current={day} />
      {busiestHour === null ? (
        <CustomEmptyState
          icon={ChartColumn}
          title={hours.length === 0 ? `No opening hours for ${dayName}` : `No peak hours for ${dayName} yet`}
          hint="They come from the visits of the last 4 weeks."
        />
      ) : (
        <div className="rounded-2xl bg-muted p-4">
          <CustomBarChart
            points={hours.map(({ hour, level }) => ({
              label: formatHour(hour),
              value: level,
              isHighlighted: hour === busiestHour,
            }))}
            summary={`${busiest} ${quietest}`}
            axisLabels={pickAxisLabels(labels)}
          />
        </div>
      )}
      {quietest && (
        <p className="flex items-center gap-3 text-sm text-muted-foreground">
          <Clock aria-hidden="true" className="size-4 shrink-0" />
          {quietest}
        </p>
      )}
    </CustomSection>
  );
};

export default CustomVisitPeakHours;
