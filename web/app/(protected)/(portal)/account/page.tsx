import type { Metadata } from 'next';

import { accountData } from '@/data/account';

import CustomAccountView from './_components/custom-account-view';

export const metadata: Metadata = { title: 'Your account' };

const AccountPage = async () => {
  const profiles = await accountData.getProfiles();

  return <CustomAccountView profile={profiles.staff} />;
};

export default AccountPage;
