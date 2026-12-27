'use client';

import { useState } from 'react';
import Link from 'next/link';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import type { Member, MemberDetails } from '@/types/member';

import CustomEditDetails from './custom-edit-details';
import CustomMemberPanel from './custom-member-panel';
import CustomSendReminder from './custom-send-reminder';

type CustomMemberProfileProps = {
  member: Member;
};

const CustomMemberProfile = ({ member: savedMember }: CustomMemberProfileProps) => {
  const [editedDetails, setEditedDetails] = useState<MemberDetails | null>(null);
  const member = { ...savedMember, ...editedDetails };
  const joinedMonth = formatDate(member.joined_on, { month: 'long', year: 'numeric' });

  return (
    <>
      <CustomPageHeader
        title={member.full_name}
        description={`${member.account_number}. Member since ${joinedMonth}.`}
        back={{ href: '/members', label: 'Members' }}
        actions={
          <>
            <div className="flex gap-2">
              <CustomEditDetails member={member} onSave={setEditedDetails} />
              <CustomSendReminder member={member} />
            </div>
            <Button asChild>
              <Link href={`/members/${member.id}/renew`}>Renew</Link>
            </Button>
          </>
        }
      />
      <CustomMemberPanel member={member} />
    </>
  );
};

export default CustomMemberProfile;
