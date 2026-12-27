import type { Metadata } from 'next';

import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomPager from '@/components/custom/custom-pager';
import { ACCOUNT_PAGE_SIZE, accountData } from '@/data/account';
import { getGymToday } from '@/lib/clock';
import { requireRole } from '@/lib/session';
import { staffAccountsParamsSchema } from '@/types/account';

import CustomAccountSearch from './_components/custom-account-search';
import CustomActivityPanel from './_components/custom-activity-panel';
import CustomStaffAccounts from './_components/custom-staff-accounts';
import { toStaffAccount } from './_lib/staff-accounts';

export const metadata: Metadata = { title: 'Accounts' };

const TITLE = 'Accounts';
const DESCRIPTION = 'People who work at the gym and what they can do.';

const StaffAccountsPage = async ({ searchParams }: PageProps<'/accounts'>) => {
  const user = await requireRole('/accounts');
  const { tab, q, page, ...filters } = staffAccountsParamsSchema.parse(await searchParams);
  const today = getGymToday();
  const tabs = (
    <CustomLinkTabs
      label="Accounts views"
      tabs={[
        { label: 'Accounts', href: '/accounts', isActive: tab === 'accounts' },
        { label: 'Activity log', href: '/accounts?tab=activity', isActive: tab === 'activity' },
      ]}
    />
  );

  if (tab === 'activity') {
    return (
      <>
        <CustomPageHeader title={TITLE} description={DESCRIPTION} />
        {tabs}
        <CustomActivityPanel filters={{ ...filters, page }} today={today} />
      </>
    );
  }

  const { items, total } = await accountData.list({ q, page });

  return (
    <CustomStaffAccounts
      title={TITLE}
      description={DESCRIPTION}
      accounts={items.map((account) => toStaffAccount(account, { today, userId: user.id }))}
      pager={
        <CustomPager
          label="Account pages"
          path="/accounts"
          params={{ q }}
          page={page}
          size={ACCOUNT_PAGE_SIZE}
          total={total}
        />
      }
    >
      {tabs}
      <CustomAccountSearch query={q} />
    </CustomStaffAccounts>
  );
};

export default StaffAccountsPage;
