import { z } from 'zod';

import { toQueryString } from '@/lib/query';

export const RECORD_TABS = [
  { tab: 'overview', label: 'Overview' },
  { tab: 'attendance', label: 'Attendance' },
  { tab: 'payments', label: 'Payments' },
] as const;

export const recordParamsSchema = z.object({
  tab: z.enum(['overview', 'attendance', 'payments']).catch('overview'),
  page: z.coerce.number().int().positive().catch(1),
});

type RecordTab = z.infer<typeof recordParamsSchema>['tab'];

export const getRecordHref = (id: string, tab: RecordTab, page = 1): string =>
  `/members/${id}${toQueryString({ tab: tab === 'overview' ? null : tab, page: page > 1 ? page : null })}`;
