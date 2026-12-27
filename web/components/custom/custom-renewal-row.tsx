import Link from 'next/link';

import CustomStatusBadge, { type StatusTone } from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';

type CustomRenewalRowProps = {
  memberId: string;
  name: string;
  detail: string;
  status: { tone: StatusTone; label: string };
};

const CustomRenewalRow = ({ memberId, name, detail, status }: CustomRenewalRowProps) => (
  <li className="@container py-4">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 @md:grid-cols-[minmax(0,1fr)_auto_auto]">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-sm font-medium wrap-break-word">{name}</p>
        <p className="text-sm text-muted-foreground tabular-nums">{detail}</p>
      </div>
      <CustomStatusBadge
        appearance="plain"
        tone={status.tone}
        label={status.label}
        className="col-start-1 row-start-2 justify-self-start @md:col-start-2 @md:row-start-1"
      />
      <Button
        asChild
        variant="secondary"
        size="sm"
        className="col-start-2 row-span-2 row-start-1 @md:col-start-3 @md:row-span-1"
      >
        <Link href={`/members/${memberId}/renew`} aria-label={`Renew ${name}`}>
          Renew
        </Link>
      </Button>
    </div>
  </li>
);

export default CustomRenewalRow;
