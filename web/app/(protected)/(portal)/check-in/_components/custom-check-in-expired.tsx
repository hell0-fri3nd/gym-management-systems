import Link from 'next/link';

import { Button } from '@/components/ui/button';

import { createMemberDayPass, type DayPassRequest, type DeskMember } from '../_lib/check-in-result';
import CustomCheckInMemberCard from './custom-check-in-member-card';

type CustomCheckInExpiredProps = {
  member: DeskMember;
  visitId: string | null;
  today: string;
  isPaid: boolean;
  isPending: boolean;
  onDayPass: (request: DayPassRequest) => void;
  onEnterPaid: (request: DayPassRequest) => void;
  onClose: () => void;
};

const CustomCheckInExpired = ({
  member,
  visitId,
  today,
  isPaid,
  isPending,
  onDayPass,
  onEnterPaid,
  onClose,
}: CustomCheckInExpiredProps) => {
  const request = createMemberDayPass(member, visitId);

  return (
    <CustomCheckInMemberCard
      outcome="refused"
      title="Not checked in"
      member={member}
      today={today}
      message={
        isPaid
          ? 'Their day pass is already paid today, so you can check them in.'
          : 'There is no active membership. Renew it, or check them in with a day pass.'
      }
    >
      {isPaid ? (
        <Button disabled={isPending} onClick={() => onEnterPaid(request)}>
          Check in
        </Button>
      ) : (
        <>
          <Button asChild>
            <Link href={`/members/${member.id}/renew`}>Renew</Link>
          </Button>
          <Button variant="ghost" disabled={isPending} onClick={() => onDayPass(request)}>
            Day pass
          </Button>
        </>
      )}
      <Button variant="ghost" onClick={onClose}>
        Close
      </Button>
    </CustomCheckInMemberCard>
  );
};

export default CustomCheckInExpired;
