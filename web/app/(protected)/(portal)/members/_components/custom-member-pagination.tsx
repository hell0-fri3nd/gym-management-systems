import Link from 'next/link';

import { Button } from '@/components/ui/button';
import type { MemberFilters, MemberList } from '@/types/member';

import { getMembersHref } from '../_lib/members-href';

type CustomMemberPaginationProps = {
  filters: MemberFilters;
  list: MemberList;
};

const CustomMemberPagination = ({ filters, list }: CustomMemberPaginationProps) => {
  const { items, first, total, page, has_next: hasNext } = list;

  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground tabular-nums">
        Showing {first} to {first + items.length - 1} of {total}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Button asChild variant="outline">
            <Link href={getMembersHref({ ...filters, page: page - 1 })}>Previous</Link>
          </Button>
        ) : (
          <Button variant="outline" disabled>
            Previous
          </Button>
        )}
        {hasNext ? (
          <Button asChild variant="outline">
            <Link href={getMembersHref({ ...filters, page: page + 1 })}>Next</Link>
          </Button>
        ) : (
          <Button variant="outline" disabled>
            Next
          </Button>
        )}
      </div>
    </nav>
  );
};

export default CustomMemberPagination;
