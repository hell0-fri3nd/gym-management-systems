import CustomBarChart from '@/components/custom/custom-bar-chart';
import CustomSection from '@/components/custom/custom-section';
import { pickAxisLabels } from '@/lib/report-copy';
import type { PeakHour } from '@/types/dashboard';

type CustomPeakHoursProps = {
  title?: string;
  description: string;
  hours: PeakHour[];
  className?: string;
};

const CustomPeakHours = ({ title = 'Peak hours', description, hours, className }: CustomPeakHoursProps) => (
  <CustomSection title={title} description={description} className={className}>
    {hours.some((hour) => hour.level > 0) && (
      <CustomBarChart
        points={hours.map((hour) => ({ label: hour.label, value: hour.level, isHighlighted: hour.is_highlighted }))}
        summary={`${title}. ${description}`}
        axisLabels={pickAxisLabels(hours.map((hour) => hour.label))}
        className="h-28 md:h-32"
      />
    )}
  </CustomSection>
);

export default CustomPeakHours;
