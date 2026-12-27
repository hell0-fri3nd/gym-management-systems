import { useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { z } from 'zod';

const tabSchema = z.enum(['search', 'walk-in']).catch('search');

export const useCheckInUrl = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = tabSchema.parse(searchParams.get('tab'));
  const [query, setQuery] = useState(searchParams.get('q') ?? '');

  const update = (nextTab: string, nextQuery: string) => {
    const params = new URLSearchParams();
    if (nextTab !== 'search') params.set('tab', nextTab);
    if (nextQuery) params.set('q', nextQuery);

    setQuery(nextQuery);
    window.history.replaceState(null, '', params.size > 0 ? `${pathname}?${params}` : pathname);
  };

  return {
    tab,
    query,
    changeTab: (nextTab: string) => update(nextTab, ''),
    changeQuery: (nextQuery: string) => update(tab, nextQuery),
  };
};
