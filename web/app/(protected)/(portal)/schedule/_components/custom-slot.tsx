'use client';

import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { formatCompactTime, formatWhen } from '@/lib/coaching-dates';
import { SESSION_RESULTS } from '@/lib/session-results';
import { cn } from '@/lib/utils';

import type { SlotEntry } from '../_lib/week';
import CustomSessionDialog, { type SessionActions } from './custom-session-dialog';

type CustomSlotProps = SessionActions & {
  entry: SlotEntry;
  layout: 'cell' | 'row';
};

const CustomSlot = ({ entry, layout, onSettle, onCancel }: CustomSlotProps) => {
  const isRow = layout === 'row';
  const { date, start_time } = entry.slot;
  const hasTime = isRow || !start_time.endsWith(':00');
  const time = hasTime && (
    <span className={cn('text-xs text-muted-foreground', isRow && 'w-16 shrink-0 text-sm')}>
      {formatCompactTime(start_time)}
    </span>
  );

  if (entry.kind === 'open') {
    return (
      <div
        className={cn(
          'flex min-h-12 items-center rounded-lg border border-dashed text-muted-foreground',
          isRow ? 'min-h-14 gap-4 px-4 text-sm' : 'flex-col justify-center text-xs',
        )}
      >
        {time}
        Open
      </div>
    );
  }

  const { slot, client } = entry;
  const result = SESSION_RESULTS[slot.status];

  return (
    <CustomSessionDialog session={slot} client={client} onSettle={onSettle} onCancel={onCancel}>
      <button
        type="button"
        className={cn(
          'flex min-h-12 w-full min-w-0 rounded-lg bg-chart-2 text-left outline-none hover:bg-chart-2/80 focus-visible:ring-3 focus-visible:ring-ring/50',
          isRow ? 'min-h-14 items-center gap-4 px-4 py-2' : 'flex-col justify-center px-2 py-1',
        )}
      >
        {time}
        <span className="flex w-full min-w-0 flex-col">
          <span className="text-sm font-medium wrap-break-word">{client.name}</span>
          {slot.status === 'scheduled' ? (
            <span className="text-xs text-muted-foreground">{slot.session_type}</span>
          ) : (
            <CustomStatusBadge appearance="plain" tone={result.tone} label={result.label} className="text-xs" />
          )}
        </span>
        <span className="sr-only">{formatWhen(date, start_time)}</span>
      </button>
    </CustomSessionDialog>
  );
};

export default CustomSlot;
