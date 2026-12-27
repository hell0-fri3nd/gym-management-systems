import type { ReactNode } from 'react';
import Link from 'next/link';
import { CircleCheck, CircleX, TriangleAlert } from 'lucide-react';

import CustomStatusBadge, { type StatusTone } from '@/components/custom/custom-status-badge';
import { getInitials } from '@/lib/format';
import { cn } from '@/lib/utils';

const OUTCOMES = {
  done: { icon: CircleCheck, className: 'text-active' },
  warning: { icon: TriangleAlert, className: 'text-expiring' },
  refused: { icon: CircleX, className: 'text-destructive' },
} as const;

type CustomCheckInResultCardProps = {
  outcome: keyof typeof OUTCOMES;
  title: string;
  person: { name: string; detail: string; href?: string };
  status?: { tone: StatusTone; label: string };
  message: string;
  children: ReactNode;
};

const CustomCheckInResultCard = ({
  outcome,
  title,
  person: { name, detail, href },
  status,
  message,
  children,
}: CustomCheckInResultCardProps) => {
  const { icon: Icon, className } = OUTCOMES[outcome];

  return (
    <section className="flex flex-col rounded-2xl bg-muted">
      <div role="status" className="border-b border-foreground/10 p-5 md:px-6">
        <h2 className={cn('flex items-center gap-3 font-semibold', className)}>
          <Icon aria-hidden="true" className="size-5 shrink-0" />
          {title}
        </h2>
      </div>
      <div className="flex flex-col gap-6 p-5 md:p-6">
        <div className="flex items-center gap-5">
          <div
            aria-hidden="true"
            className="flex size-24 shrink-0 items-center justify-center rounded-xl bg-foreground/5 text-3xl font-semibold"
          >
            {getInitials(name)}
          </div>
          <div className="flex min-w-0 flex-col items-start gap-1">
            {href ? (
              <Link
                href={href}
                className="max-w-full rounded-lg text-2xl font-semibold tracking-tight wrap-break-word underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              >
                {name}
              </Link>
            ) : (
              <p className="max-w-full text-2xl font-semibold tracking-tight wrap-break-word">{name}</p>
            )}
            <p className="text-sm text-muted-foreground">{detail}</p>
            {status && (
              <CustomStatusBadge
                tone={status.tone}
                label={status.label}
                appearance="plain"
                className="shrink justify-start font-medium"
              />
            )}
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{message}</p>
        <div className="flex flex-wrap gap-2 *:flex-1 md:*:flex-none">{children}</div>
      </div>
    </section>
  );
};

export default CustomCheckInResultCard;
