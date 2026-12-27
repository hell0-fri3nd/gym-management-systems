import { useState } from 'react';
import { CircleCheck, X } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import type { DeskVisit } from '@/types/check-in';

import { formatPeople } from '../_lib/check-in-format';
import { type DayPassRequest, fromVisit } from '../_lib/check-in-result';
import type { CheckInDesk } from '../_lib/use-check-in';
import { getWaitingCopy, getWaitingKind } from '../_lib/waiting-visit';
import CustomCheckInPerson from './custom-check-in-person';
import CustomCheckInRemoveDialog from './custom-check-in-remove-dialog';
import CustomCheckInWaitingActions from './custom-check-in-waiting-actions';

type CustomCheckInWaitingListProps = {
  visits: DeskVisit[];
  desk: CheckInDesk;
  today: string;
  dayPassPrice: string | null;
  paidPersonIds: string[];
  onDayPass: (request: DayPassRequest) => void;
};

const CustomCheckInWaitingList = ({
  visits,
  desk,
  today,
  dayPassPrice,
  paidPersonIds,
  onDayPass,
}: CustomCheckInWaitingListProps) => {
  const [removing, setRemoving] = useState<DeskVisit | null>(null);

  const renderVisit = (visit: DeskVisit) => {
    const { person } = visit;
    const kind = getWaitingKind(visit);
    const isPaid = person !== null && paidPersonIds.includes(person.id);
    const { detail, tone, label } = getWaitingCopy(visit, isPaid, today);
    const hasCard = person !== null && kind === 'expired_member';
    const isRemovable = kind !== 'leaving' && kind !== 'mismatch';

    return (
      <CustomCheckInPerson
        key={visit.id}
        name={visit.name}
        detail={detail}
        tone={tone}
        status={label}
        onOpen={
          hasCard
            ? () => desk.setResult({ type: 'expired', member: fromVisit(person, visit), visitId: visit.id })
            : undefined
        }
      >
        <CustomCheckInWaitingActions
          visit={visit}
          desk={desk}
          dayPassPrice={dayPassPrice}
          isPaid={isPaid}
          onDayPass={onDayPass}
        />
        {isRemovable && (
          <Button
            variant="ghost"
            aria-label={`Remove ${visit.name}`}
            title="Remove from the waiting list"
            disabled={desk.isPending}
            className="max-w-11"
            onClick={() => setRemoving(visit)}
          >
            <X aria-hidden="true" />
          </Button>
        )}
      </CustomCheckInPerson>
    );
  };

  return (
    <CustomSection title="Waiting for you" action={formatPeople(visits.length)}>
      {visits.length === 0 ? (
        <div className="border-t">
          <CustomEmptyState
            icon={CircleCheck}
            title="Nobody is waiting"
            hint="Guests and anything unpaid show up here."
          />
        </div>
      ) : (
        <ul>{visits.map(renderVisit)}</ul>
      )}
      <p className="text-sm text-muted-foreground">
        Members with an active membership go straight in and out. Guests, expired memberships and names that don&apos;t
        match wait for you here.
      </p>
      {removing && (
        <CustomCheckInRemoveDialog
          name={removing.name}
          onClose={() => setRemoving(null)}
          onConfirm={() => desk.undo(removing.id, `${removing.name} removed`, 'They are not checked in.')}
        />
      )}
    </CustomSection>
  );
};

export default CustomCheckInWaitingList;
