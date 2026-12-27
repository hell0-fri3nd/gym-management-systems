import { formatDate } from '@/lib/format';
import type { Visit, VisitMethod } from '@/types/visit';

import CustomVisitDuration from '@/components/custom/custom-visit-duration';
import CustomVisitMethodIcon from './custom-visit-method-icon';
import CustomVisitTime from '@/components/custom/custom-visit-time';

type CustomVisitRowProps = {
  visit: Visit;
};

const METHOD_LABELS = {
  app: 'app',
  qr_form: 'QR form',
  staff: 'by staff',
} as const satisfies Record<VisitMethod, string>;

const CustomVisitRow = ({ visit }: CustomVisitRowProps) => (
  <li className="flex items-center gap-4 border-b py-3">
    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
      <CustomVisitMethodIcon method={visit.method} />
    </span>
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <p className="text-sm font-medium">
        {formatDate(visit.date, { weekday: 'long', month: 'short', day: 'numeric' })}
      </p>
      <p className="text-sm text-muted-foreground tabular-nums">
        <CustomVisitTime at={visit.checked_in_at} />
        {visit.checked_out_at && (
          <>
            {' to '}
            <CustomVisitTime at={visit.checked_out_at} />
          </>
        )}
        , {METHOD_LABELS[visit.method]}
      </p>
    </div>
    {visit.minutes === null ? (
      <p className="shrink-0 text-sm text-muted-foreground">No check-out</p>
    ) : (
      <p className="shrink-0 text-sm font-medium tabular-nums">
        <CustomVisitDuration minutes={visit.minutes} />
      </p>
    )}
  </li>
);

export default CustomVisitRow;
