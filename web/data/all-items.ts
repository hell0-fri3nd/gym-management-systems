import 'server-only';

import type { z } from 'zod';

import { apiFetch } from '@/data/api-client';
import { toQueryString } from '@/lib/query';
import { MAX_PAGE_SIZE } from '@/types/page';

type ItemPage<Item> = { items: Item[]; total: number };

export const fetchAllItems = async <Item>(
  path: `/${string}`,
  schema: z.ZodType<ItemPage<Item>>,
  filters: Record<string, string> = {},
): Promise<Item[]> => {
  const fetchPage = (page: number) =>
    apiFetch(`${path}${toQueryString({ ...filters, page, size: MAX_PAGE_SIZE })}`, { schema });
  const first = await fetchPage(1);
  const pageCount = Math.ceil(first.total / MAX_PAGE_SIZE);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) => fetchPage(index + 2)),
  );

  return [first, ...rest].flatMap(({ items }) => items);
};
