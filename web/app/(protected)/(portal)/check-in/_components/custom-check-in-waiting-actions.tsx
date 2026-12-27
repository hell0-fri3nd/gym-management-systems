import Link from 'next/link';

import { Button } from '@/components/ui/button';
import type { DeskVisit } from '@/types/check-in';

import { createGuestDayPass, createMemberDayPass, type DayPassRequest, fromVisit } from '../_lib/check-in-result';
import type { CheckInDesk } from '../_lib/use-check-in';
import { getWaitingKind } from '../_lib/waiting-visit';

type CustomCheckInWaitingActionsProps = {
  visit: DeskVisit;
  desk: CheckInDesk;
  dayPassPrice: string | null;
  isPaid: boolean;
  onDayPass: (request: DayPassRequest) => void;
};

const CustomCheckInWaitingActions = ({
  visit,
  desk,
  dayPassPrice,
  isPaid,
  onDayPass,
}: CustomCheckInWaitingActionsProps) => {
  const { isPending, setResult, enter, enterPaid, checkOut } = desk;
  const { id, name, person } = visit;
  const kind = getWaitingKind(visit);

  if (kind === 'leaving') {
    return (
      <Button disabled={isPending} onClick={() => checkOut(id, name)}>
        Check out
      </Button>
    );
  }

  if (!person) {
    return (
      <Button variant="secondary" onClick={() => setResult({ type: 'mismatch', visit })}>
        Check
      </Button>
    );
  }

  const member = fromVisit(person, visit);

  if (kind === 'covered_member') {
    return (
      <Button disabled={isPending} onClick={() => enter(member, id)}>
        Check in
      </Button>
    );
  }

  const request = person.type === 'guest' ? createGuestDayPass(person, id) : createMemberDayPass(member, id);

  if (isPaid) {
    return (
      <Button disabled={isPending} onClick={() => enterPaid(request)}>
        Check in
      </Button>
    );
  }

  if (kind === 'guest') {
    return <Button onClick={() => onDayPass(request)}>Record {dayPassPrice ?? 'day pass'} and check in</Button>;
  }

  return (
    <>
      <Button asChild>
        <Link href={`/members/${person.id}/renew`}>Renew</Link>
      </Button>
      <Button variant="secondary" onClick={() => onDayPass(request)}>
        Day pass {dayPassPrice}
      </Button>
    </>
  );
};

export default CustomCheckInWaitingActions;
