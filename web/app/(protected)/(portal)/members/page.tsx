import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchX, UserRoundPlus } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { Button } from '@/components/ui/button';
import { memberData } from '@/data/member';
import { requireRole } from '@/lib/session';
import { memberFiltersSchema } from '@/types/member';

import CustomMemberFilters from './_components/custom-member-filters';
import CustomMemberPagination from './_components/custom-member-pagination';
import CustomMembersTable from './_components/custom-members-table';

export const metadata: Metadata = { title: 'Members' };

const MembersPage = async ({ searchParams }: PageProps<'/members'>) => {
  await requireRole('/members');

  const filters = memberFiltersSchema.parse(await searchParams);
  const list = await memberData.list(filters);

  return (
    <>
      <CustomPageHeader
        title="Members"
        description={`${list.counts.all} members. Sample data.`}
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
      {list.items.length > 0 ? (
        <>
          <CustomMembersTable members={list.items} />
          <CustomMemberPagination filters={filters} list={list} />
        </>
      ) : (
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
