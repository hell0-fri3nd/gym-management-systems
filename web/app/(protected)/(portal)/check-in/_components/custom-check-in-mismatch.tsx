import { Button } from '@/components/ui/button';
import { formatGymTime } from '@/lib/clock';
import type { DeskVisit } from '@/types/check-in';

import { createGuestDayPass, type DayPassRequest, type DeskMember, fromPerson } from '../_lib/check-in-result';
import { describeMismatch, getPossiblePeople } from '../_lib/waiting-visit';
import CustomCheckInResultCard from './custom-check-in-result-card';

type CustomCheckInMismatchProps = {
  visit: DeskVisit;
  isPending: boolean;
  onCheckIn: (member: DeskMember, visitId: string) => void;
  onDayPass: (request: DayPassRequest) => void;
  onRefuse: (visit: DeskVisit) => void;
  onClose: () => void;
};

const CustomCheckInMismatch = ({
  visit,
  isPending,
  onCheckIn,
  onDayPass,
  onRefuse,
  onClose,
}: CustomCheckInMismatchProps) => (
  <CustomCheckInResultCard
    outcome="warning"
    title="Name doesn't match the account"
    person={{ name: visit.name, detail: `As typed on the form, ${formatGymTime(visit.requested_at)}` }}
    message={`${describeMismatch(visit)}. Ask who they are first, then choose the right person.`}
  >
    <Button disabled={isPending} onClick={() => onRefuse(visit)}>
      Don&apos;t check in
    </Button>
    {getPossiblePeople(visit).map((person) =>
      person.type === 'member' ? (
        <Button
          key={person.id}
          variant="ghost"
          disabled={isPending}
          onClick={() => onCheckIn(fromPerson(person), visit.id)}
        >
          Check in {person.name}
        </Button>
      ) : (
        <Button
          key={person.id}
          variant="ghost"
          disabled={isPending}
          onClick={() => onDayPass(createGuestDayPass(person, visit.id))}
        >
          Day pass for {person.name}
        </Button>
      ),
    )}
    <Button variant="ghost" onClick={onClose}>
      Decide later
    </Button>
  </CustomCheckInResultCard>
);

export default CustomCheckInMismatch;
