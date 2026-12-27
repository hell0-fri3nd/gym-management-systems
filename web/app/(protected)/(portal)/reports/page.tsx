import type { Metadata } from 'next';
import { Download } from 'lucide-react';

import CustomDownloadButton from '@/components/custom/custom-download-button';
import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { reportData } from '@/data/report';
import { getGymToday } from '@/lib/clock';
import { formatDate } from '@/lib/format';
import { formatDaysOfMonth, formatMonthLabel } from '@/lib/report-copy';
import { requireRole } from '@/lib/session';
import { createReportFiltersSchema, type ReportFilters } from '@/types/report';

import CustomAttendanceReport from './_components/custom-attendance-report';
import CustomReportDatePicker from './_components/custom-report-date-picker';
import CustomSalesReport from './_components/custom-sales-report';
import { getDownloadHref, getReportFileName, getReportHref } from './_lib/report-url';

export const metadata: Metadata = { title: 'Reports' };

const TABS = [
  { value: 'sales', label: 'Sales' },
  { value: 'attendance', label: 'Attendance' },
] as const;

const PERIODS = [
  { value: 'day', label: 'Day' },
  { value: 'month', label: 'Month' },
] as const;

const getRangeLabel = ({ period, date }: ReportFilters, today: string) => {
  if (period === 'day') return formatDate(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  if (date.slice(0, 7) !== today.slice(0, 7)) return formatMonthLabel(date);

  return `${formatDaysOfMonth(`${today.slice(0, 7)}-01`, today)}, ${today.slice(0, 4)}`;
};

const renderReport = async (filters: ReportFilters, today: string) =>
  filters.tab === 'sales' ? (
    <CustomSalesReport report={await reportData.getSales(filters)} />
  ) : (
    <CustomAttendanceReport report={await reportData.getAttendance(filters)} today={today} />
  );

const ReportsPage = async ({ searchParams }: PageProps<'/reports'>) => {
  await requireRole('/reports');

  const today = getGymToday();
  const filters = createReportFiltersSchema(today).parse(await searchParams);
  const report = await renderReport(filters, today);

  return (
    <>
      <CustomPageHeader
        title="Reports"
        description={getRangeLabel(filters, today)}
        actions={
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <CustomLinkTabs
              label="Period"
              tabs={PERIODS.map(({ value, label }) => ({
                label,
                href: getReportHref({ ...filters, period: value }),
                isActive: filters.period === value,
              }))}
            />
            <CustomReportDatePicker filters={filters} today={today} />
            <CustomDownloadButton
              href={getDownloadHref(filters)}
              fileName={getReportFileName(filters)}
              variant="secondary"
            >
              <Download aria-hidden="true" />
              Download CSV
            </CustomDownloadButton>
          </div>
        }
      />
      <CustomLinkTabs
        label="Reports"
        tabs={TABS.map(({ value, label }) => ({
          label,
          href: getReportHref({ ...filters, tab: value }),
          isActive: filters.tab === value,
        }))}
      />
      {report}
    </>
  );
};

export default ReportsPage;
