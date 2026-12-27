import { Button } from '@/components/ui/button';
import { formatGymTime } from '@/lib/clock';

import type { CheckInResult, DayPassRequest } from '../_lib/check-in-result';
import type { CheckInDesk } from '../_lib/use-check-in';
import CustomCheckInEntered from './custom-check-in-entered';
import CustomCheckInExpired from './custom-check-in-expired';
import CustomCheckInMemberCard from './custom-check-in-member-card';
import CustomCheckInMismatch from './custom-check-in-mismatch';

type CustomCheckInResultProps = {
  result: Exclude<CheckInResult, { type: 'walk_in' }>;
  desk: CheckInDesk;
  today: string;
  paidPersonIds: string[];
  onDayPass: (request: DayPassRequest) => void;
};

const CustomCheckInResult = ({ result, desk, today, paidPersonIds, onDayPass }: CustomCheckInResultProps) => {
  const { isPending, enter, enterPaid, checkOut, undo } = desk;
  const handleClose = () => desk.setResult(null);

  if (result.type === 'mismatch') {
    return (
      <CustomCheckInMismatch
        visit={result.visit}
        isPending={isPending}
        onCheckIn={enter}
        onDayPass={onDayPass}
        onRefuse={({ id, name }) => undo(id, `${name} not checked in`, 'Removed from the waiting list.')}
        onClose={handleClose}
      />
    );
  }

  const { member } = result;

  if (result.type === 'expired') {
    return (
      <CustomCheckInExpired
        member={member}
        visitId={result.visitId}
        today={today}
        isPaid={paidPersonIds.includes(member.id)}
        isPending={isPending}
        onDayPass={onDayPass}
        onEnterPaid={enterPaid}
        onClose={handleClose}
      />
    );
  }

  if (result.type === 'checked_in') {
    return (
      <CustomCheckInEntered
        member={member}
        visit={result.visit}
        today={today}
        isPending={isPending}
        onClose={handleClose}
        onUndo={() => undo(result.visit.id, 'Check-in undone', `${member.name} is not checked in.`)}
      />
    );
  }

  if (result.type === 'inside') {
    const { id, checked_in_at, requested_at } = result.visit;

    return (
      <CustomCheckInMemberCard
        outcome="warning"
        title={`Already checked in at ${formatGymTime(checked_in_at ?? requested_at)}`}
        member={member}
        today={today}
        message="They are still in the gym. Check them out if they are leaving, or if they forgot to last time."
      >
        <Button onClick={handleClose}>Close</Button>
        <Button variant="ghost" disabled={isPending} onClick={() => checkOut(id, member.name)}>
          Check out
        </Button>
      </CustomCheckInMemberCard>
    );
  }

  return (
    <CustomCheckInMemberCard
      outcome="warning"
      title={`Already checked in at ${formatGymTime(result.checkedInAt)}`}
      member={member}
      today={today}
      statusDetail="repeat"
      message="Two check-ins within two hours can mean someone else is using their account. Check who it is first."
    >
      <Button onClick={handleClose}>Don&apos;t check in</Button>
      <Button variant="ghost" disabled={isPending} onClick={() => enter(member, null)}>
        Check in anyway
      </Button>
    </CustomCheckInMemberCard>
  );
};

export default CustomCheckInResult;
