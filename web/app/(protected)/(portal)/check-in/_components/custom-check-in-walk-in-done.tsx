import { CircleCheck } from 'lucide-react';

import CustomPanel from '@/components/custom/custom-panel';
import { Button } from '@/components/ui/button';
import { formatGymTime } from '@/lib/clock';
import { formatPeso } from '@/lib/format';
import type { DayPassEntry } from '@/types/check-in';

import { METHOD_WORDS } from '../_lib/check-in-result';

type CustomCheckInWalkInDoneProps = {
  entry: DayPassEntry;
  isPending: boolean;
  onNext: () => void;
  onUndo: () => void;
};

const CustomCheckInWalkInDone = ({ entry: { visit, pass }, isPending, onNext, onUndo }: CustomCheckInWalkInDoneProps) => (
  <CustomPanel>
    <div role="status">
      <h2 className="flex items-center gap-3 font-semibold text-active">
        <CircleCheck aria-hidden="true" className="size-5 shrink-0" />
        <span className="min-w-0 wrap-break-word">
          {visit.name} checked in at {formatGymTime(visit.checked_in_at ?? visit.requested_at)}
        </span>
      </h2>
    </div>
    <p className="text-sm text-muted-foreground">
      {pass && `Day pass, ${formatPeso(pass.amount)} ${METHOD_WORDS[pass.method]}, received by ${pass.received_by}. `}
      Check them out when they leave.
    </p>
    <div className="flex flex-wrap gap-2 *:flex-1 md:*:flex-none">
      <Button onClick={onNext}>Next walk-in</Button>
      <Button variant="ghost" disabled={isPending} onClick={onUndo}>
        Undo check-in
      </Button>
    </div>
  </CustomPanel>
);

export default CustomCheckInWalkInDone;
