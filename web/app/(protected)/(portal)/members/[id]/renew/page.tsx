import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { memberData } from '@/data/member';
import { packageData } from '@/data/package';
import { requireRole } from '@/lib/session';

import CustomRenewFlow from './_components/custom-renew-flow';

export const metadata: Metadata = { title: 'Renew membership' };

const RenewMembershipPage = async ({ params }: PageProps<'/members/[id]/renew'>) => {
  await requireRole('/members/[id]/renew');

  const { id } = await params;
  const [member, packages] = await Promise.all([memberData.get(id), packageData.list()]);

  if (!member) notFound();

  const memberships = packages.filter((option) => option.is_on_sale && option.unit === 'days');

  return <CustomRenewFlow key={member.id} member={member} packages={memberships} />;
};

export default RenewMembershipPage;
