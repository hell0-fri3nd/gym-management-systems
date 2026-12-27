import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

import CustomInitials from '@/components/custom/custom-initials';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import type { CoachClient } from '@/types/coaching';

import { describeMembership, isRunningLow } from '../_lib/clients';

type CustomClientRowProps = {
  client: CoachClient;
  href: string;
};

const CustomClientRow = ({ client, href }: CustomClientRowProps) => {
  const sessionsLeft = `${client.sessions_left} left`;

  return (
    <li>
      <Link
        href={href}
        className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 rounded-lg px-2 py-4 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <CustomInitials name={client.name} />
        <span className="flex min-w-0 flex-col items-start gap-0.5">
          <span className="max-w-full font-medium wrap-break-word">{client.name}</span>
          <CustomStatusBadge appearance="plain" {...describeMembership(client.membership_status)} />
        </span>
        {isRunningLow(client) ? (
          <CustomStatusBadge appearance="plain" tone="expiring" label={sessionsLeft} className="tabular-nums" />
        ) : (
          <span className="text-muted-foreground tabular-nums">{sessionsLeft}</span>
        )}
        <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
      </Link>
    </li>
  );
};

export default CustomClientRow;
