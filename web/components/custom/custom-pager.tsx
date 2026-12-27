import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { toQueryString } from '@/lib/query';

type CustomPagerProps = {
  label: string;
  path: string;
  params?: Record<string, string>;
  page: number;
  size: number;
  total: number;
};

const CustomPager = ({ label, path, params, page, size, total }: CustomPagerProps) => {
  if (total <= size && page === 1) return null;

  const pageCount = Math.max(1, Math.ceil(total / size));
  const steps = [
    { name: 'Previous', target: Math.min(page - 1, pageCount) },
    { name: 'Next', target: page + 1 },
  ];

  return (
    <nav aria-label={label} className="flex items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground tabular-nums">
        Page {page} of {pageCount}
      </p>
      <div className="flex gap-2">
        {steps.map(({ name, target }) =>
          target >= 1 && target <= pageCount ? (
            <Button key={name} asChild variant="outline">
              <Link href={`${path}${toQueryString({ ...params, page: target })}`} scroll={false}>
                {name}
              </Link>
            </Button>
          ) : (
            <Button key={name} variant="outline" disabled>
              {name}
            </Button>
          ),
        )}
      </div>
    </nav>
  );
};

export default CustomPager;
