import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

const SEARCH_DELAY_MS = 300;

/** Keeps the search in the URL, where the page reads it, and the page of the list as it was. */
export const usePayerSearch = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const createHref = (nextQuery: string) => {
    const params = new URLSearchParams(searchParams);

    if (nextQuery) params.set('q', nextQuery);
    else params.delete('q');

    return params.size > 0 ? `${pathname}?${params}` : pathname;
  };

  const changeQuery = (nextQuery: string) => {
    clearTimeout(timer.current);
    setQuery(nextQuery);
    timer.current = setTimeout(() => router.replace(createHref(nextQuery.trim()), { scroll: false }), SEARCH_DELAY_MS);
  };

  const clear = () => {
    clearTimeout(timer.current);
    setQuery('');
    window.history.replaceState(null, '', createHref(''));
  };

  return { query, changeQuery, clear };
};
