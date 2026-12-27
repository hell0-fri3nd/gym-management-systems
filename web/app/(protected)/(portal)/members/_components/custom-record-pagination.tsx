import Link from 'next/link';

import { Button } from '@/components/ui/button';

type CustomRecordPaginationProps = {
  list: { items: unknown[]; page: number; size: number; total: number };
  getHref: (page: number) => string;
};

const CustomRecordPagination = ({ list, getHref }: CustomRecordPaginationProps) => {
  const { items, page, size, total } = list;
  const first = (page - 1) * size + 1;
  const hasNext = page * size < total;

  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground tabular-nums">
        Showing {first} to {first + items.length - 1} of {total}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Button asChild variant="outline">
            <Link href={getHref(page - 1)}>Previous</Link>
          </Button>
        ) : (
          <Button variant="outline" disabled>
            Previous
          </Button>
        )}
        {hasNext ? (
          <Button asChild variant="outline">
            <Link href={getHref(page + 1)}>Next</Link>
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

export default CustomRecordPagination;
