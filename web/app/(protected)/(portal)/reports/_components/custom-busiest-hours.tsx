import { Clock } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import { formatDate } from '@/lib/format';
import type { BusyHour } from '@/types/report';

import { createBusyGrid } from '../_lib/busy-hours';
import CustomBusyGrid from './custom-busy-grid';

type CustomBusiestHoursProps = {
  busyHours: BusyHour[];
  busiest: BusyHour | null;
  lastDay: string;
};

const LEGEND_OPACITIES = [0.1, 0.3, 0.5, 0.7] as const;

const CustomBusiestHours = ({ busyHours, busiest, lastDay }: CustomBusiestHoursProps) => {
  const lastDayLabel = formatDate(lastDay, { month: 'short', day: 'numeric', year: 'numeric' });

  if (!busiest) {
    return (
      <CustomSection title="Busiest hours">
        <CustomEmptyState
          icon={Clock}
          title="No check-ins to compare yet"
          hint={`Nobody checked in during the 4 weeks up to ${lastDayLabel}.`}
        />
      </CustomSection>
    );
  }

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
      <CustomBusyGrid {...createBusyGrid(busyHours)} busiest={busiest} />
      <p className="text-sm text-muted-foreground">
        Average check-ins per hour over the 4 weeks up to {lastDayLabel}.
      </p>
    </CustomSection>
  );
};

export default CustomBusiestHours;
