import { CircleCheck } from 'lucide-react';

import CustomPanel from '@/components/custom/custom-panel';
import { Button } from '@/components/ui/button';

import { formatTime } from '../_lib/check-in-format';
import type { WalkInResult } from '../_lib/check-in-state';
import { METHOD_WORDS } from '../_lib/use-check-in';

type CustomCheckInWalkInDoneProps = {
  result: WalkInResult;
  dayPassPrice: string;
  onNext: () => void;
};

const CustomCheckInWalkInDone = ({ result, dayPassPrice, onNext }: CustomCheckInWalkInDoneProps) => (
  <CustomPanel>
    <div role="status">
      <h2 className="flex items-center gap-3 font-semibold text-active">
        <CircleCheck aria-hidden="true" className="size-5 shrink-0" />
        <span className="min-w-0 wrap-break-word">
          {result.name} checked in at {formatTime(result.checkedInAt)}
        </span>
      </h2>
    </div>
    <p className="text-sm text-muted-foreground">
      Day pass, {dayPassPrice} {METHOD_WORDS[result.method]}, received by {result.receivedBy}. Check them out when they
      leave.
    </p>
    <Button onClick={onNext} className="w-full md:w-fit">
      Next walk-in
    </Button>
  </CustomPanel>
);

export default CustomCheckInWalkInDone;
