import type { Metadata } from 'next';

import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { accountData } from '@/data/account';
import { requireRole } from '@/lib/session';
import { staffAccountsParamsSchema } from '@/types/account';

import CustomActivityLog from './_components/custom-activity-log';
import CustomStaffAccounts from './_components/custom-staff-accounts';

export const metadata: Metadata = { title: 'Staff accounts' };

const TITLE = 'Staff accounts';
const DESCRIPTION = 'People who work at the gym and what they can do.';

const StaffAccountsPage = async ({ searchParams }: PageProps<'/staff-accounts'>) => {
  await requireRole('/staff-accounts');

  const { tab, q, type } = staffAccountsParamsSchema.parse(await searchParams);
  const tabs = (
    <CustomLinkTabs
      label="Staff accounts views"
      tabs={[
        { label: 'Accounts', href: '/staff-accounts', isActive: tab === 'accounts' },
        { label: 'Activity log', href: '/staff-accounts?tab=activity', isActive: tab === 'activity' },
      ]}
    />
  );

  if (tab === 'activity') {
    const entries = await accountData.listActivity({ q, type });

    return (
      <>
        <CustomPageHeader title={TITLE} description={DESCRIPTION} />
        {tabs}
        <CustomActivityLog entries={entries} filters={{ q, type }} />
      </>
    );
  }

  const accounts = await accountData.list();

  return (
    <CustomStaffAccounts title={TITLE} description={DESCRIPTION} accounts={accounts}>
      {tabs}
    </CustomStaffAccounts>
  );
};

export default StaffAccountsPage;
