import { Activity } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { GymBusyness } from '@/types/gym-status';

type CustomVisitBusynessProps = {
  busyness: GymBusyness | null;
};

const BUSYNESS_COPY = {
  quiet: { title: 'Quiet right now.', hint: 'A good time to come in.', className: 'bg-active-muted text-active' },
  moderate: { title: 'Fairly busy right now.', hint: 'Some equipment may be taken.', className: 'bg-muted' },
  busy: { title: 'Busy right now.', hint: 'Expect to share equipment.', className: 'bg-expiring-muted text-expiring' },
} as const satisfies Record<GymBusyness, { title: string; hint: string; className: string }>;

const CLOSED_COPY = { title: 'Closed right now.', hint: 'Check the usual hours below.', className: 'bg-muted' } as const;

const CustomVisitBusyness = ({ busyness }: CustomVisitBusynessProps) => {
  const { title, hint, className } = busyness ? BUSYNESS_COPY[busyness] : CLOSED_COPY;

  return (
    <p className={cn('flex items-center gap-3 rounded-xl px-4 py-3 text-sm', className)}>
      <Activity aria-hidden="true" className="size-4 shrink-0" />
      <span>
        <span className="font-semibold">{title}</span> {hint}
      </span>
    </p>
  );
};

export default CustomVisitBusyness;
