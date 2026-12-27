import Link from 'next/link';

import { Button } from '@/components/ui/button';
import type { CheckInMember, WaitingVisit } from '@/types/check-in';

import { formatTime, getMembershipCopy } from '../_lib/check-in-format';
import type { MemberResult, MismatchVisit } from '../_lib/check-in-state';
import CustomCheckInResultCard from './custom-check-in-result-card';

type CustomCheckInResultProps = {
  result: MemberResult;
  dayPassPrice: string;
  onClose: () => void;
  onUndo: (result: Extract<MemberResult, { type: 'checked_in' }>) => void;
  onCheckIn: (member: CheckInMember, waiting?: WaitingVisit) => void;
  onDayPass: (member: CheckInMember) => void;
  onRefuse: (waiting: MismatchVisit) => void;
};

const CustomCheckInResult = ({
  result,
  dayPassPrice,
  onClose,
  onUndo,
  onCheckIn,
  onDayPass,
  onRefuse,
}: CustomCheckInResultProps) => {
  const { member } = result;
  const renewHref = `/members/${member.id}/renew`;

  if (result.type === 'expired') {
    return (
      <CustomCheckInResultCard
        outcome="refused"
        title="Not checked in"
        member={member}
        status={getMembershipCopy(member.end_date, 'full')}
        message="Renew the membership, or check them in as a walk-in with a day pass."
      >
        <Button asChild>
          <Link href={renewHref}>Renew and check in</Link>
        </Button>
        <Button variant="ghost" onClick={() => onDayPass(member)}>
          Day pass, {dayPassPrice}
        </Button>
      </CustomCheckInResultCard>
    );
  }

  if (result.type === 'repeat') {
    return (
      <CustomCheckInResultCard
        outcome="warning"
        title={`Already checked in at ${formatTime(result.checkedInAt)}`}
        member={member}
        status={getMembershipCopy(member.end_date, 'repeat')}
        message="Two check-ins within two hours can mean someone else is using their account. Check that the face matches the photo first."
      >
        <Button onClick={onClose}>Don&apos;t check in</Button>
        <Button variant="ghost" onClick={() => onCheckIn(member)}>
          Check in anyway
        </Button>
      </CustomCheckInResultCard>
    );
  }

  if (result.type === 'mismatch') {
    return (
      <CustomCheckInResultCard
        outcome="warning"
        title="Name doesn't match the account"
        member={member}
        status={getMembershipCopy(member.end_date, 'full')}
        message={`${result.waiting.name} typed this account's number. Check that the face matches the photo first.`}
      >
        <Button onClick={() => onRefuse(result.waiting)}>Don&apos;t check in</Button>
        <Button variant="ghost" onClick={() => onCheckIn(member, result.waiting)}>
          Check in {member.name}
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Decide later
        </Button>
      </CustomCheckInResultCard>
    );
  }

  const status = getMembershipCopy(member.end_date, 'full');
  const title = `Checked in at ${formatTime(result.visit.occurred_at)}`;

  if (status.tone === 'expiring') {
    return (
      <CustomCheckInResultCard
        outcome="done"
        title={title}
        member={member}
        status={status}
        message="The membership is still active, so the visit counts. This is a good moment to offer a renewal."
      >
        <Button asChild>
          <Link href={renewHref}>Renew now</Link>
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Next member
        </Button>
      </CustomCheckInResultCard>
    );
  }

  return (
    <CustomCheckInResultCard
      outcome="done"
      title={title}
      member={member}
      status={status}
      message="Check that the face matches the photo."
    >
      <Button onClick={onClose}>Done</Button>
      <Button variant="ghost" onClick={() => onUndo(result)}>
        Undo check-in
      </Button>
    </CustomCheckInResultCard>
  );
};

export default CustomCheckInResult;
