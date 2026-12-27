type CustomVisitTimeProps = {
  at: string;
};

const formatClock = (at: string) => {
  const hour = Number(at.slice(11, 13));
  const period = hour < 12 ? 'AM' : 'PM';

  return `${hour % 12 || 12}:${at.slice(14, 16)} ${period}`;
};

const CustomVisitTime = ({ at }: CustomVisitTimeProps) => (
  <time dateTime={at} className="whitespace-nowrap">
    {formatClock(at)}
  </time>
);

export default CustomVisitTime;
