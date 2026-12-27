import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { z } from 'zod';

const SEARCH_DELAY_MS = 300;

const tabSchema = z.enum(['search', 'walk-in']).catch('search');

const createHref = (pathname: string, tab: string, query: string) => {
  const params = new URLSearchParams();
  if (tab !== 'search') params.set('tab', tab);
  if (query) params.set('q', query);

  return params.size > 0 ? `${pathname}?${params}` : pathname;
};

export const useCheckInUrl = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = tabSchema.parse(searchParams.get('tab'));
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const changeTab = (nextTab: string) => {
    clearTimeout(timer.current);
    setQuery('');
    window.history.replaceState(null, '', createHref(pathname, nextTab, ''));
  };

  const changeQuery = (nextQuery: string) => {
    clearTimeout(timer.current);
    setQuery(nextQuery);
    timer.current = setTimeout(
      () => router.replace(createHref(pathname, tab, nextQuery.trim()), { scroll: false }),
      SEARCH_DELAY_MS,
    );
  };

  return { tab, query, changeTab, changeQuery };
};
