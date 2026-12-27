import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';

import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import { memberData } from '@/data/member';
import { requireRole } from '@/lib/session';

import CustomMemberAttendance from '../_components/custom-member-attendance';
import CustomMemberOverview from '../_components/custom-member-overview';
import CustomMemberPayments from '../_components/custom-member-payments';

export const metadata: Metadata = { title: 'Member' };

const TABS = [
  { tab: 'overview', label: 'Overview' },
  { tab: 'attendance', label: 'Attendance' },
  { tab: 'payments', label: 'Payments' },
] as const;

const tabParamsSchema = z.object({ tab: z.enum(['overview', 'attendance', 'payments']).catch('overview') });

const MemberPage = async ({ params, searchParams }: PageProps<'/members/[id]'>) => {
  await requireRole('/members/[id]');

  const { id } = await params;
  const { tab: activeTab } = tabParamsSchema.parse(await searchParams);
  const [member, activity] = await Promise.all([memberData.get(id), memberData.getActivity(id)]);

  if (!member || !activity) notFound();

  return (
    <>
      <CustomLinkTabs
        label="Member record"
        tabs={TABS.map(({ tab, label }) => ({
          label,
          href: tab === 'overview' ? `/members/${id}` : `/members/${id}?tab=${tab}`,
          isActive: tab === activeTab,
        }))}
      />
      {activeTab === 'overview' && <CustomMemberOverview activity={activity} status={member.status} />}
      {activeTab === 'attendance' && (
        <CustomMemberAttendance visits={activity.visits} total={activity.visits_this_month} />
      )}
      {activeTab === 'payments' && <CustomMemberPayments payments={activity.payments} />}
    </>
  );
};

export default MemberPage;
