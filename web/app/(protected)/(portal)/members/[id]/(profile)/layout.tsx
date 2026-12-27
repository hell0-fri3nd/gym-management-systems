import { notFound } from 'next/navigation';

import { memberData } from '@/data/member';

import CustomMemberProfile from '../_components/custom-member-profile';

const MemberLayout = async ({ children, params }: LayoutProps<'/members/[id]'>) => {
  const { id } = await params;
  const member = await memberData.get(id);

  if (!member) notFound();

  return (
    <>
      <CustomMemberProfile key={member.id} member={member} />
      {children}
    </>
  );
};

export default MemberLayout;
