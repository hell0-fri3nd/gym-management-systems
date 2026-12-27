import { formatMinutes } from '@/lib/visit-length';

type CustomVisitDurationProps = {
  minutes: number;
};

const CustomVisitDuration = ({ minutes }: CustomVisitDurationProps) => (
  <span className="whitespace-nowrap">{formatMinutes(minutes)}</span>
);

export default CustomVisitDuration;
