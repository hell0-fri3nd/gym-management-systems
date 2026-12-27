import type { ReportFilters } from '@/types/report';

const toQuery = ({ tab, period, date }: ReportFilters) => new URLSearchParams({ tab, period, date }).toString();

export const getReportHref = (filters: ReportFilters): string => `/reports?${toQuery(filters)}`;

export const getDownloadHref = (filters: ReportFilters): string => `/reports/download?${toQuery(filters)}`;

export const getReportFileName = ({ tab, period, date }: ReportFilters): string =>
  `gym-${tab}-${period === 'day' ? date : date.slice(0, 7)}.csv`;
