import { z } from 'zod';

export const createPageSchema = <Item extends z.ZodType>(itemSchema: Item) =>
  z.object({
    items: z.array(itemSchema),
    page: z.number().int(),
    size: z.number().int(),
    total: z.number().int(),
  });

export const MAX_PAGE_SIZE = 100;
