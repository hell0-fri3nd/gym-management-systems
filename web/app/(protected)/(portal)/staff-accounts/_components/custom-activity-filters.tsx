import Form from 'next/form';
import Link from 'next/link';
import { Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ACTIVITY_FILTERS, type ActivityFilters } from '@/types/account';

type CustomActivityFiltersProps = {
  filters: ActivityFilters;
};

const FILTER_LABELS = {
  all: 'All',
  money: 'Money',
  members: 'Members',
  'sign-in': 'Sign-in',
} as const satisfies Record<ActivityFilters['type'], string>;

const createHref = ({ q, type }: ActivityFilters) => {
  const params = new URLSearchParams({ tab: 'activity' });

  if (type !== 'all') params.set('type', type);
  if (q) params.set('q', q);

  return `/staff-accounts?${params.toString()}`;
};

const CustomActivityFilters = ({ filters }: CustomActivityFiltersProps) => (
  <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
    <Form action="/staff-accounts" role="search" className="relative w-full lg:max-w-80">
      <input type="hidden" name="tab" value="activity" />
      <input type="hidden" name="type" value={filters.type} />
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        key={filters.q}
        type="search"
        name="q"
        defaultValue={filters.q}
        aria-label="Search a name or action"
        placeholder="Search a name or action"
        className="pl-10!"
      />
    </Form>
    <nav aria-label="Filter the activity log" className="flex flex-wrap gap-2">
      {ACTIVITY_FILTERS.map((type) => (
        <Button key={type} asChild variant={type === filters.type ? 'default' : 'outline'}>
          <Link href={createHref({ q: filters.q, type })} scroll={false} aria-current={type === filters.type ? 'true' : undefined}>
            {FILTER_LABELS[type]}
          </Link>
        </Button>
      ))}
    </nav>
  </div>
);

export default CustomActivityFilters;
