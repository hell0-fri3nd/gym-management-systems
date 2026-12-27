import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SearchX, UserRoundPlus, UsersRound } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { Button } from '@/components/ui/button';
import { memberData } from '@/data/member';
import { getGymToday } from '@/lib/clock';
import { requireRole } from '@/lib/session';
import { memberFiltersSchema } from '@/types/member';

import CustomMemberFilters from './_components/custom-member-filters';
import CustomMembersTable from './_components/custom-members-table';
import CustomRecordPagination from './_components/custom-record-pagination';
import { getMembersHref } from './_lib/members-href';

export const metadata: Metadata = { title: 'Members' };

const MembersPage = async ({ searchParams }: PageProps<'/members'>) => {
  await requireRole('/members');

  const filters = memberFiltersSchema.parse(await searchParams);
  const list = await memberData.list(filters);
  const { all } = list.counts;
  const hasFilters = filters.q !== '' || filters.status !== 'all';

  if (list.items.length === 0 && list.total > 0) {
    redirect(getMembersHref({ ...filters, page: Math.ceil(list.total / list.size) }));
  }

  return (
    <>
      <CustomPageHeader
        title="Members"
        description={`${all} ${all === 1 ? 'member' : 'members'}${filters.q ? ' found' : ''}.`}
        actions={
          <Button asChild>
            <Link href="/members/new">
              <UserRoundPlus aria-hidden="true" />
              Register member
            </Link>
          </Button>
        }
      />
      <CustomMemberFilters filters={filters} counts={list.counts} />
      {list.items.length > 0 && (
        <>
          <CustomMembersTable members={list.items} today={getGymToday()} />
          <CustomRecordPagination list={list} getHref={(page) => getMembersHref({ ...filters, page })} />
        </>
      )}
      {list.items.length === 0 && !hasFilters && (
        <CustomEmptyState icon={UsersRound} title="No members yet" hint="Register the first one to see them here." />
      )}
      {list.items.length === 0 && hasFilters && (
        <CustomEmptyState
          icon={SearchX}
          title="No members match"
          hint="Check the spelling, or search by contact or account number."
          action={
            <Button asChild variant="secondary">
              <Link href="/members">Clear filters</Link>
            </Button>
          }
        />
      )}
    </>
  );
};

export default MembersPage;
