import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { formatGymTime } from '@/lib/clock';
import type { DeskVisit } from '@/types/check-in';

import type { DeskMember } from '../_lib/check-in-result';
import CustomCheckInMemberCard from './custom-check-in-member-card';

type CustomCheckInEnteredProps = {
  member: DeskMember;
  visit: DeskVisit;
  today: string;
  isPending: boolean;
  onClose: () => void;
  onUndo: () => void;
};

const getMessage = ({ warning }: DeskVisit, isExpiring: boolean) => {
  if (warning) {
    return `They also checked in at ${formatGymTime(warning.checked_in_at)}. Two check-ins within two hours can mean someone else is using their account.`;
  }

  if (isExpiring) {
    return 'The membership is still active, so the visit counts. This is a good moment to offer a renewal.';
  }

  return 'The visit is saved. Wrong person? Undo it.';
};

const CustomCheckInEntered = ({ member, visit, today, isPending, onClose, onUndo }: CustomCheckInEnteredProps) => {
  const isExpiring = member.membership?.state === 'expiring';

  return (
    <CustomCheckInMemberCard
      outcome="done"
      title={`Checked in at ${formatGymTime(visit.checked_in_at ?? visit.requested_at)}`}
      member={member}
      today={today}
      message={getMessage(visit, isExpiring)}
    >
      <Button onClick={onClose}>Done</Button>
      {isExpiring && (
        <Button asChild variant="secondary">
          <Link href={`/members/${member.id}/renew`}>Renew now</Link>
        </Button>
      )}
      <Button variant="ghost" disabled={isPending} onClick={onUndo}>
        Undo check-in
      </Button>
    </CustomCheckInMemberCard>
  );
};

export default CustomCheckInEntered;
