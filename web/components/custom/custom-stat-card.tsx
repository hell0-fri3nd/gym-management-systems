import type { ReactNode } from 'react';

type CustomStatCardProps = {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
};

const CustomStatCard = ({ label, value, hint, icon }: CustomStatCardProps) => (
  <div className="flex min-w-0 flex-col gap-1">
    <dt className="flex items-center gap-2 text-sm text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0">
      {icon}
      {label}
    </dt>
    <dd className="flex flex-col gap-1">
      <span className="text-3xl font-semibold tracking-tight wrap-break-word tabular-nums md:text-4xl">{value}</span>
      {hint && <span className="text-sm text-muted-foreground">{hint}</span>}
    </dd>
  </div>
);

export default CustomStatCard;
