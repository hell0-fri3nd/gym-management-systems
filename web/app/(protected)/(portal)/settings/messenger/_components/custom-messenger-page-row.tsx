import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { getInitials } from '@/lib/format';

type CustomMessengerPageRowProps = {
  name: string;
  description: string;
  status: string;
};

const CustomMessengerPageRow = ({ name, description, status }: CustomMessengerPageRowProps) => (
  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-foreground/5 text-sm font-semibold"
      >
        {getInitials(name)}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5 text-sm">
        <p className="font-medium">{name}</p>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
    <CustomStatusBadge tone="active" appearance="plain" label={status} />
  </div>
);

export default CustomMessengerPageRow;
