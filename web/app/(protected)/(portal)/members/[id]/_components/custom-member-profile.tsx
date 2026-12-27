import Link from 'next/link';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { Button } from '@/components/ui/button';
import { toGymDate } from '@/lib/clock';
import { formatDate } from '@/lib/format';
import type { Member } from '@/types/member';

import CustomEditDetails from './custom-edit-details';
import CustomMemberPanel from './custom-member-panel';
import CustomSendReminder from './custom-send-reminder';

type CustomMemberProfileProps = {
  member: Member;
  today: string;
};

const CustomMemberProfile = ({ member, today }: CustomMemberProfileProps) => {
  const joinedMonth = formatDate(toGymDate(member.created_at), { month: 'long', year: 'numeric' });

  return (
    <>
      <CustomPageHeader
        title={member.name}
        description={`${member.account_number}. Member since ${joinedMonth}.`}
        back={{ href: '/members', label: 'Members' }}
        actions={
          <>
            <div className="flex gap-2">
              <CustomEditDetails
                memberId={member.id}
                today={today}
                details={{
                  name: member.name,
                  contact_number: member.contact_number,
                  email: member.email ?? '',
                  birth_date: member.birth_date,
                  emergency_contact_name: member.emergency_contact_name,
                  emergency_contact_number: member.emergency_contact_number,
                }}
              />
              <CustomSendReminder
                memberId={member.id}
                name={member.name}
                contactNumber={member.contact_number}
                endsOn={member.membership?.ends_on}
                today={today}
              />
            </div>
            <Button asChild>
              <Link href={`/members/${member.id}/renew`}>Renew</Link>
            </Button>
          </>
        }
      />
      <CustomMemberPanel member={member} today={today} />
    </>
  );
};

export default CustomMemberProfile;
