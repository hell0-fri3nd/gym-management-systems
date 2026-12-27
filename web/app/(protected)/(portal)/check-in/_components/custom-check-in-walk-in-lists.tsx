import type { ReactNode } from 'react';
import { LogOut } from 'lucide-react';

import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { formatGymTime } from '@/lib/clock';
import type { DeskVisit } from '@/types/check-in';

import { formatPeople, formatStay, maskPhone } from '../_lib/check-in-format';

type CustomCheckInWalkInListsProps = {
  visits: DeskVisit[];
  isPending: boolean;
  onCheckOut: (visitId: string, name: string) => void;
};

const renderRow = ({ id, name, contact_number }: DeskVisit, detail: string, trailing: ReactNode) => (
  <li key={id} className="flex items-center justify-between gap-4 border-t py-4 text-sm">
    <div className="flex min-w-0 flex-col gap-0.5">
      <p className="font-medium wrap-break-word">{name}</p>
      <p className="text-muted-foreground first-letter:uppercase">
        {contact_number && `${maskPhone(contact_number)}, `}
        {detail}
      </p>
    </div>
    <div className="shrink-0 text-muted-foreground">{trailing}</div>
  </li>
);

const CustomCheckInWalkInLists = ({ visits, isPending, onCheckOut }: CustomCheckInWalkInListsProps) => {
  const walkIns = visits.filter(({ person }) => person?.type === 'guest');
  const inside = walkIns.filter(({ state }) => state === 'checked_in' || state === 'waiting_to_leave');
  const left = walkIns
    .flatMap((visit) => (visit.checked_out_at ? [{ visit, leftAt: visit.checked_out_at }] : []))
    .sort((a, b) => Date.parse(b.leftAt) - Date.parse(a.leftAt));

  return (
    <>
      <CustomSection title="Walk-ins in the gym now" action={formatPeople(inside.length)}>
        {inside.length === 0 && <p className="border-t py-4 text-sm text-muted-foreground">No walk-ins right now.</p>}
        <ul>
          {inside.map((visit) =>
            renderRow(
              visit,
              `in at ${formatGymTime(visit.checked_in_at ?? visit.requested_at)}`,
              <Button
                variant="secondary"
                disabled={isPending}
                onClick={() => onCheckOut(visit.id, visit.name)}
                className="text-foreground"
              >
                <LogOut aria-hidden="true" />
                Check out
                <span className="sr-only">{visit.name}</span>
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
          {left.map(({ visit, leftAt }) => {
            const enteredAt = visit.checked_in_at ?? visit.requested_at;

            return renderRow(
              visit,
              `${formatGymTime(enteredAt)} to ${formatGymTime(leftAt)}`,
              formatStay(enteredAt, leftAt),
            );
          })}
        </ul>
      </CustomSection>
    </>
  );
};

export default CustomCheckInWalkInLists;
