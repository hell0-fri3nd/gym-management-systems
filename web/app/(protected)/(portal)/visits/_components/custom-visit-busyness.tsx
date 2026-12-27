import { Activity } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { GymBusyness } from '@/types/visit';

type CustomVisitBusynessProps = {
  busyness: GymBusyness;
};

const BUSYNESS_COPY = {
  quiet: { title: 'Quiet right now.', hint: 'A good time to come in.', className: 'bg-active-muted text-active' },
  steady: { title: 'Steady right now.', hint: 'Some equipment may be taken.', className: 'bg-muted' },
  busy: { title: 'Busy right now.', hint: 'Expect to share equipment.', className: 'bg-expiring-muted text-expiring' },
} as const satisfies Record<GymBusyness, { title: string; hint: string; className: string }>;

const CustomVisitBusyness = ({ busyness }: CustomVisitBusynessProps) => {
  const { title, hint, className } = BUSYNESS_COPY[busyness];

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
