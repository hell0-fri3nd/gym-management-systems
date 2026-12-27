import { formatGymTime } from '@/lib/clock';

type CustomVisitTimeProps = {
  at: string;
};

const CustomVisitTime = ({ at }: CustomVisitTimeProps) => (
  <time dateTime={at} className="whitespace-nowrap">
    {formatGymTime(at)}
  </time>
);

export default CustomVisitTime;
