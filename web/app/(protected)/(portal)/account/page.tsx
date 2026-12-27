import type { Metadata } from 'next';

import { accountData } from '@/data/account';
import { userData } from '@/data/user';
import { getPrimaryRole } from '@/lib/navigation';
import { requireRole } from '@/lib/session';

import CustomAccountView from './_components/custom-account-view';

export const metadata: Metadata = { title: 'Your account' };

const AccountPage = async () => {
  const user = await requireRole('/account');
  const [profiles, { has_pin: hasPin }] = await Promise.all([accountData.getProfiles(), userData.getPinStatus()]);
  const profile = {
    ...profiles[getPrimaryRole(user.roles)],
    full_name: user.name,
    email: user.email ?? '',
  };

  return <CustomAccountView profile={profile} roles={user.roles} hasPin={hasPin} />;
};

export default AccountPage;
