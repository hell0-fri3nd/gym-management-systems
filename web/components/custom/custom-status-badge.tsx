import { cva } from 'class-variance-authority';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type StatusTone = 'active' | 'expiring' | 'expired' | 'neutral';

type CustomStatusBadgeProps = {
  tone: StatusTone;
  label: string;
  appearance?: 'badge' | 'plain';
  className?: string;
};

const statusVariants = cva('gap-2 text-xs', {
  variants: {
    tone: {
      active: 'text-active',
      expiring: 'text-expiring',
      expired: 'text-destructive',
      neutral: 'text-muted-foreground',
    },
    appearance: {
      badge: 'h-6 px-2.5',
      plain: 'h-auto rounded-none bg-transparent p-0 text-sm font-normal whitespace-normal',
    },
  },
  compoundVariants: [
    { appearance: 'badge', tone: 'active', className: 'bg-active-muted' },
    { appearance: 'badge', tone: 'expiring', className: 'bg-expiring-muted' },
    { appearance: 'badge', tone: 'expired', className: 'bg-destructive-muted' },
    { appearance: 'badge', tone: 'neutral', className: 'bg-muted' },
  ],
});

const MARK_SHAPES = {
  active: 'size-1.5 rounded-full',
  expiring: 'size-1.5 rounded-xs',
  expired: 'h-0.5 w-1.5',
  neutral: 'size-1.5 rounded-full opacity-50',
} as const satisfies Record<StatusTone, string>;

const CustomStatusBadge = ({ tone, label, appearance = 'badge', className }: CustomStatusBadgeProps) => (
  <Badge variant="secondary" className={cn(statusVariants({ tone, appearance }), className)}>
    <span aria-hidden="true" className={cn('shrink-0 bg-current', MARK_SHAPES[tone])} />
    {label}
  </Badge>
);

export default CustomStatusBadge;
