import type { ComponentProps } from 'react';

import { getMembershipCopy } from '../_lib/check-in-format';
import type { DeskMember } from '../_lib/check-in-result';
import CustomCheckInResultCard from './custom-check-in-result-card';

type CustomCheckInMemberCardProps = Omit<ComponentProps<typeof CustomCheckInResultCard>, 'person' | 'status'> & {
  member: DeskMember;
  today: string;
  statusDetail?: 'full' | 'repeat';
};

const CustomCheckInMemberCard = ({
  member: { id, name, detail, membership, is_membership_known: isMembershipKnown },
  today,
  statusDetail = 'full',
  ...card
}: CustomCheckInMemberCardProps) => (
  <CustomCheckInResultCard
    {...card}
    person={{ name, detail, href: `/members/${id}` }}
    status={isMembershipKnown ? getMembershipCopy(membership, statusDetail, today) : undefined}
  />
);

export default CustomCheckInMemberCard;
