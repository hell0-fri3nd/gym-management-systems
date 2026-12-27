import type { Metadata } from 'next';
import { Download } from 'lucide-react';

import CustomDownloadButton from '@/components/custom/custom-download-button';
import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { reportData } from '@/data/report';
import { formatDate, SAMPLE_TODAY } from '@/lib/format';
import { formatMonthLabel } from '@/lib/report-copy';
import { requireRole } from '@/lib/session';
import { type ReportFilters, reportFiltersSchema } from '@/types/report';

import CustomReportBody from './_components/custom-report-body';
import CustomReportDatePicker from './_components/custom-report-date-picker';
import { getReportCsv } from './_lib/report-csv';
import { getReportHref } from './_lib/report-url';

export const metadata: Metadata = { title: 'Reports' };

const TABS = [
  { value: 'sales', label: 'Sales' },
  { value: 'attendance', label: 'Attendance' },
  { value: 'shifts', label: 'Shift summaries' },
] as const;

const PERIODS = [
  { value: 'day', label: 'Day' },
  { value: 'month', label: 'Month' },
] as const;

const getRangeLabel = ({ period, date }: ReportFilters) => {
  if (period === 'day') return formatDate(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  if (date.slice(0, 7) === SAMPLE_TODAY.slice(0, 7)) return 'December 1 to 26, 2026';

  return formatMonthLabel(date);
};

const ReportsPage = async ({ searchParams }: PageProps<'/reports'>) => {
  await requireRole('/reports');

  const filters = reportFiltersSchema.parse(await searchParams);
  const report = await reportData.get(filters);
  const fileDate = filters.period === 'day' ? filters.date : filters.date.slice(0, 7);

  return (
    <>
      <CustomPageHeader
        title="Reports"
        description={`${getRangeLabel(filters)}. Sample data.`}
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
            <CustomReportDatePicker filters={filters} />
            <CustomDownloadButton
              table={getReportCsv(report)}
              fileName={`gym-${filters.tab}-${fileDate}.csv`}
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
      <CustomReportBody report={report} tab={filters.tab} />
    </>
  );
};

export default ReportsPage;
