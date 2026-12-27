import { notFound } from 'next/navigation';

import { memberData } from '@/data/member';
import { getGymToday } from '@/lib/clock';
import { requireRole } from '@/lib/session';

import CustomMemberProfile from '../_components/custom-member-profile';

const MemberLayout = async ({ children, params }: LayoutProps<'/members/[id]'>) => {
  await requireRole('/members/[id]');

  const { id } = await params;
  const member = await memberData.get(id);

  if (!member) notFound();

  return (
    <>
      <CustomMemberProfile member={member} today={getGymToday()} />
      {children}
    </>
  );
};

export default MemberLayout;
