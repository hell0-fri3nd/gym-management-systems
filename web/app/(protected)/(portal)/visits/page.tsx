import type { Metadata } from 'next';
import { CalendarX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { visitData } from '@/data/visit';
import { requireRole } from '@/lib/session';
import { cn } from '@/lib/utils';
import { visitSearchParamsSchema } from '@/types/visit';

import CustomVisitLegend from './_components/custom-visit-legend';
import CustomVisitMonth from './_components/custom-visit-month';
import CustomVisitPeakHours from './_components/custom-visit-peak-hours';
import CustomVisitStats from './_components/custom-visit-stats';

export const metadata: Metadata = { title: 'Attendance' };

const VisitsPage = async ({ searchParams }: PageProps<'/visits'>) => {
  await requireRole('/visits');

  const { view, day } = visitSearchParamsSchema.parse(await searchParams);
  const [months, summary, peakDay, busyness] = await Promise.all([
    visitData.listMonths(),
    visitData.getSummary(),
    visitData.getPeakDay(day),
    visitData.getBusyness(),
  ]);

  return (
    <>
      <CustomPageHeader title="Attendance" description="Your visits and when the gym is usually busy." />
      <div className="lg:hidden [&_a]:justify-center [&_li]:flex-1 [&_ul]:w-full">
        <CustomLinkTabs
          label="Attendance"
          tabs={[
            { label: 'My visits', href: `/visits?view=visits&day=${day}`, isActive: view === 'visits' },
            { label: 'Peak hours', href: `/visits?view=peak&day=${day}`, isActive: view === 'peak' },
          ]}
        />
      </div>
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className={cn('min-w-0 flex-col gap-8 lg:flex', view === 'visits' ? 'flex' : 'hidden')}>
          <CustomVisitStats summary={summary} />
          {months.length === 0 && (
            <CustomEmptyState icon={CalendarX} title="No visits yet" hint="Scan the gym QR to check in." />
          )}
          {months.map((month, index) => (
            <CustomVisitMonth key={month.month} month={month} isLatest={index === 0} />
          ))}
          {months.length > 0 && <CustomVisitLegend />}
        </div>
        <div className={cn('min-w-0 lg:block', view === 'visits' && 'hidden')}>
          <CustomVisitPeakHours peakDay={peakDay} busyness={busyness} />
        </div>
      </div>
    </>
  );
};

export default VisitsPage;
