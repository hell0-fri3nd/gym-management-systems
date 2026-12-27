import 'server-only';

import { apiDownload, apiFetch } from '@/data/api-client';
import { toQueryString } from '@/lib/query';
import {
  type AttendanceReport,
  attendanceReportSchema,
  type ReportFilters,
  type SalesReport,
  salesReportSchema,
} from '@/types/report';

type ReportRange = Pick<ReportFilters, 'period' | 'date'>;

const BYTE_ORDER_MARK = '\uFEFF';

const toRangeQuery = ({ period, date }: ReportRange, format?: 'csv') => toQueryString({ period, day: date, format });

export const reportData = {
  getSales: (range: ReportRange): Promise<SalesReport> =>
    apiFetch(`/reports/sales${toRangeQuery(range)}`, { schema: salesReportSchema }),

  getAttendance: (range: ReportRange): Promise<AttendanceReport> =>
    apiFetch(`/reports/attendance${toRangeQuery(range)}`, { schema: attendanceReportSchema }),

  getCsv: async ({ tab, ...range }: ReportFilters): Promise<string> =>
    `${BYTE_ORDER_MARK}${await apiDownload(`/reports/${tab}${toRangeQuery(range, 'csv')}`)}`,
};
