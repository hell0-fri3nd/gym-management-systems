import Link from 'next/link';

import { Button } from '@/components/ui/button';

type CustomVisitPagesProps = {
  page: number;
  size: number;
  total: number;
};

const CustomVisitPages = ({ page, size, total }: CustomVisitPagesProps) => {
  const first = (page - 1) * size + 1;
  const last = Math.min(page * size, total);

  return (
    <nav aria-label="Visit pages" className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground tabular-nums">
        Showing {first} to {last} of {total}.
      </p>
      {total > size && (
        <div className="flex gap-2">
          {page > 1 && (
            <Button asChild variant="secondary">
              <Link href={`/visits?page=${page - 1}`}>Newer visits</Link>
            </Button>
          )}
          {last < total && (
            <Button asChild variant="secondary">
              <Link href={`/visits?page=${page + 1}`}>Older visits</Link>
            </Button>
          )}
        </div>
      )}
    </nav>
  );
};

export default CustomVisitPages;
