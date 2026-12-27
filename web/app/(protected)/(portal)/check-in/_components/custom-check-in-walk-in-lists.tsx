import type { ReactNode } from 'react';
import { LogOut } from 'lucide-react';

import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import type { WalkInVisit } from '@/types/check-in';

import { formatPeople, formatStay, formatTime, maskPhone } from '../_lib/check-in-format';

type CustomCheckInWalkInListsProps = {
  walkIns: WalkInVisit[];
  onCheckOut: (walkInId: string) => void;
};

const renderRow = (walkIn: WalkInVisit, detail: string, trailing: ReactNode) => (
  <li key={walkIn.id} className="flex items-center justify-between gap-4 border-t py-4 text-sm">
    <div className="flex min-w-0 flex-col gap-0.5">
      <p className="font-medium wrap-break-word">{walkIn.name}</p>
      <p className="text-muted-foreground">
        {maskPhone(walkIn.contact_number)}, {detail}
      </p>
    </div>
    <div className="shrink-0 text-muted-foreground">{trailing}</div>
  </li>
);

const CustomCheckInWalkInLists = ({ walkIns, onCheckOut }: CustomCheckInWalkInListsProps) => {
  const inside = walkIns.filter(({ checked_out_at }) => !checked_out_at);
  const left = walkIns
    .flatMap((walkIn) => (walkIn.checked_out_at ? [{ walkIn, leftAt: walkIn.checked_out_at }] : []))
    .sort((a, b) => b.leftAt.localeCompare(a.leftAt));

  return (
    <>
      <CustomSection title="Walk-ins in the gym now" action={formatPeople(inside.length)}>
        {inside.length === 0 && (
          <p className="border-t py-4 text-sm text-muted-foreground">No walk-ins right now.</p>
        )}
        <ul>
          {inside.map((walkIn) =>
            renderRow(
              walkIn,
              `in at ${formatTime(walkIn.checked_in_at)}`,
              <Button variant="secondary" onClick={() => onCheckOut(walkIn.id)} className="text-foreground">
                <LogOut aria-hidden="true" />
                Check out
                <span className="sr-only">{walkIn.name}</span>
              </Button>,
            ),
          )}
        </ul>
      </CustomSection>
      <CustomSection title="Checked out today">
        {left.length === 0 && (
          <p className="border-t py-4 text-sm text-muted-foreground">No walk-in has checked out yet.</p>
        )}
        <ul>
          {left.map(({ walkIn, leftAt }) =>
            renderRow(
              walkIn,
              `${formatTime(walkIn.checked_in_at)} to ${formatTime(leftAt)}`,
              formatStay(walkIn.checked_in_at, leftAt),
            ),
          )}
        </ul>
      </CustomSection>
    </>
  );
};

export default CustomCheckInWalkInLists;
