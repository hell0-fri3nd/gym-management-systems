import type { Metadata } from 'next';

import { packageData } from '@/data/package';
import { requireRole } from '@/lib/session';

import CustomRegisterMember from './_components/custom-register-member';

export const metadata: Metadata = { title: 'Register member' };

const RegisterMemberPage = async () => {
  await requireRole('/members/new');

  const packages = await packageData.list();
  const memberships = packages.filter((option) => option.is_on_sale && option.unit === 'days');

  return <CustomRegisterMember packages={memberships} />;
};

export default RegisterMemberPage;
