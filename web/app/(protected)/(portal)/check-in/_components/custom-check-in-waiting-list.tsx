import Link from 'next/link';
import { CircleCheck } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import type { WaitingVisit } from '@/types/check-in';

import { formatPeople, getWaitingCopy } from '../_lib/check-in-format';
import type { MemberResult } from '../_lib/check-in-state';
import type { DayPassGuest } from '../_lib/use-check-in';
import CustomCheckInPerson from './custom-check-in-person';

type CustomCheckInWaitingListProps = {
  visits: WaitingVisit[];
  dayPassPrice: string;
  onDayPass: (guest: DayPassGuest) => void;
  onCheckOut: (walkInId: string) => void;
  onShow: (result: MemberResult) => void;
};

const CustomCheckInWaitingList = ({
  visits,
  dayPassPrice,
  onDayPass,
  onCheckOut,
  onShow,
}: CustomCheckInWaitingListProps) => {
  const renderActions = (visit: WaitingVisit) => {
    const guest = { name: visit.name, contactNumber: visit.contact_number };

    if (visit.kind === 'guest_in') {
      return (
        <Button onClick={() => onDayPass({ ...guest, person: 'guest' })}>Record {dayPassPrice} and check in</Button>
      );
    }

    if (visit.kind === 'guest_out') return <Button onClick={() => onCheckOut(visit.walk_in_id)}>Check out</Button>;

    if (visit.kind === 'name_mismatch') {
      return (
        <Button
          variant="secondary"
          onClick={() => onShow({ type: 'mismatch', member: visit.member, waiting: visit })}
        >
          Check
        </Button>
      );
    }

    return (
      <>
        <Button asChild>
          <Link href={`/members/${visit.member.id}/renew`}>Renew</Link>
        </Button>
        <Button variant="secondary" onClick={() => onDayPass({ ...guest, person: 'member' })}>
          Day pass {dayPassPrice}
        </Button>
      </>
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
        <ul>
          {visits.map((visit) => {
            const copy = getWaitingCopy(visit);

            return (
              <CustomCheckInPerson
                key={visit.id}
                name={visit.name}
                detail={copy.detail}
                tone={copy.tone}
                status={copy.label}
                onOpen={
                  visit.kind === 'expired_member'
                    ? () => onShow({ type: 'expired', member: visit.member })
                    : undefined
                }
              >
                {renderActions(visit)}
              </CustomCheckInPerson>
            );
          })}
        </ul>
      )}
      <p className="text-sm text-muted-foreground">
        Members with an active membership go straight in and out. Guests, expired memberships and names that don&apos;t
        match wait for you here.
      </p>
    </CustomSection>
  );
};

export default CustomCheckInWaitingList;
