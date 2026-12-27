import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import { memberData } from '@/data/member';
import { getGymToday } from '@/lib/clock';
import { requireRole } from '@/lib/session';

import CustomMemberAttendance from '../_components/custom-member-attendance';
import CustomMemberOverview from '../_components/custom-member-overview';
import CustomMemberPayments from '../_components/custom-member-payments';
import { getRecordHref, RECORD_TABS, recordParamsSchema } from '../_lib/record-tabs';

export const metadata: Metadata = { title: 'Member' };

const MemberPage = async ({ params, searchParams }: PageProps<'/members/[id]'>) => {
  const user = await requireRole('/members/[id]');

  const { id } = await params;
  const { tab: activeTab, page } = recordParamsSchema.parse(await searchParams);
  const member = await memberData.get(id);

  if (!member) notFound();

  const getHref = (nextPage: number) => getRecordHref(id, activeTab, nextPage);

  return (
    <>
      <CustomLinkTabs
        label="Member record"
        tabs={RECORD_TABS.map(({ tab, label }) => ({
          label,
          href: getRecordHref(id, tab),
          isActive: tab === activeTab,
        }))}
      />
      {activeTab === 'overview' && <CustomMemberOverview member={member} user={user} today={getGymToday()} />}
      {activeTab === 'attendance' && (
        <CustomMemberAttendance list={await memberData.listVisits(id, page)} getHref={getHref} />
      )}
      {activeTab === 'payments' && (
        <CustomMemberPayments list={await memberData.listPayments(id, page)} getHref={getHref} />
      )}
    </>
  );
};

export default MemberPage;
