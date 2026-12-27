import CustomVisitDuration from '@/components/custom/custom-visit-duration';
import CustomVisitTime from '@/components/custom/custom-visit-time';
import { toGymDate } from '@/lib/clock';
import { formatDate } from '@/lib/format';
import { getMinutesBetween } from '@/lib/visit-length';
import type { Visit, VisitMethod } from '@/types/visit';

import CustomVisitMethodIcon from './custom-visit-method-icon';

type CustomVisitRowProps = {
  visit: Visit;
};

const METHOD_LABELS = {
  app: 'app',
  qr_form: 'QR form',
  staff: 'by staff',
} as const satisfies Record<VisitMethod, string>;

const CustomVisitRow = ({ visit: { state, method, requested_at, checked_in_at, checked_out_at } }: CustomVisitRowProps) => {
  const enteredAt = checked_in_at ?? requested_at;

  return (
    <li className="flex items-center gap-4 border-b py-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
        <CustomVisitMethodIcon method={method} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-sm font-medium">
          {formatDate(toGymDate(enteredAt), { weekday: 'long', month: 'short', day: 'numeric' })}
        </p>
        <p className="text-sm text-muted-foreground tabular-nums">
          <CustomVisitTime at={enteredAt} />
          {checked_out_at && (
            <>
              {' to '}
              <CustomVisitTime at={checked_out_at} />
            </>
          )}
          , {METHOD_LABELS[method]}
        </p>
      </div>
      {checked_out_at ? (
        <p className="shrink-0 text-sm font-medium tabular-nums">
          <CustomVisitDuration minutes={getMinutesBetween(enteredAt, checked_out_at)} />
        </p>
      ) : (
        <p className="shrink-0 text-sm text-muted-foreground">
          {state === 'closed' ? 'No check-out' : 'No check-out yet'}
        </p>
      )}
    </li>
  );
};

export default CustomVisitRow;
