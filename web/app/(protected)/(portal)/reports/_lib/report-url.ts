import type { ReportFilters } from '@/types/report';

export const getReportHref = ({ tab, period, date }: ReportFilters): string =>
  `/reports?${new URLSearchParams({ tab, period, date }).toString()}`;
