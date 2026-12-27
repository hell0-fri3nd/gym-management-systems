import CustomBarChart from '@/components/custom/custom-bar-chart';
import CustomSection from '@/components/custom/custom-section';
import type { PeakHour } from '@/types/dashboard';

type CustomPeakHoursProps = {
  title?: string;
  description: string;
  hours: PeakHour[];
  className?: string;
};

const AXIS_LABELS = ['8 AM', '12 PM', '4 PM', '8 PM'];

const CustomPeakHours = ({ title = 'Peak hours', description, hours, className }: CustomPeakHoursProps) => (
  <CustomSection title={title} description={description} className={className}>
    <CustomBarChart
      points={hours.map((hour) => ({ label: hour.label, value: hour.level, isHighlighted: hour.is_highlighted }))}
      summary={`${title}. ${description}`}
      axisLabels={AXIS_LABELS}
      className="h-28 md:h-32"
    />
  </CustomSection>
);

export default CustomPeakHours;
