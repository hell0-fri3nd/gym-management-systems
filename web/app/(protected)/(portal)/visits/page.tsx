import type { Metadata } from 'next';
import { CalendarX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { gymStatusData } from '@/data/gym-status';
import { VISIT_PAGE_SIZE, visitData } from '@/data/visit';
import { getGymToday } from '@/lib/clock';
import { getIsoWeekday } from '@/lib/gym-hours';
import { requireRole } from '@/lib/session';
import { cn } from '@/lib/utils';
import { visitSearchParamsSchema } from '@/types/visit';

import CustomVisitLegend from './_components/custom-visit-legend';
import CustomVisitMonth from './_components/custom-visit-month';
import CustomVisitPages from './_components/custom-visit-pages';
import CustomVisitPeakHours from './_components/custom-visit-peak-hours';
import CustomVisitStats from './_components/custom-visit-stats';
import { groupByMonth } from './_lib/visit-months';

export const metadata: Metadata = { title: 'Attendance' };

const VisitsPage = async ({ searchParams }: PageProps<'/visits'>) => {
  const { id: memberId } = await requireRole('/visits');

  const today = getGymToday();
  const { view, page, day = getIsoWeekday(today) } = visitSearchParamsSchema.parse(await searchParams);
  const [{ items: visits, total }, summary, status] = await Promise.all([
    visitData.listForMember(memberId, page),
    visitData.getSummary(),
    gymStatusData.find(),
  ]);
  const months = groupByMonth(visits, { isFirstPage: page === 1, isLastPage: page * VISIT_PAGE_SIZE >= total });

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
          <CustomVisitStats summary={summary} today={today} />
          {months.length === 0 && (
            <CustomEmptyState icon={CalendarX} title="No visits yet" hint="Tap Check in on your home page when you are at the gym." />
          )}
          {months.map((month) => (
            <CustomVisitMonth key={month.month} month={month} />
          ))}
          {months.length > 0 && (
            <>
              <CustomVisitPages page={page} size={VISIT_PAGE_SIZE} total={total} />
              <CustomVisitLegend />
            </>
          )}
        </div>
        <div className={cn('min-w-0 lg:block', view === 'visits' && 'hidden')}>
          <CustomVisitPeakHours status={status} day={day} />
        </div>
      </div>
    </>
  );
};

export default VisitsPage;
