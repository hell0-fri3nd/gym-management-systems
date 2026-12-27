type CustomVisitDurationProps = {
  minutes: number;
};

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours === 0) return `${rest} min`;
  if (rest === 0) return `${hours} h`;

  return `${hours} h ${rest} min`;
};

const CustomVisitDuration = ({ minutes }: CustomVisitDurationProps) => (
  <span className="whitespace-nowrap">{formatDuration(minutes)}</span>
);

export default CustomVisitDuration;
