import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { visitData } from '@/data/visit';
import { toQueryString } from '@/lib/query';
import { requireRole } from '@/lib/session';
import { type AttendanceFilters, attendanceFiltersSchema } from '@/types/visit';

import CustomAttendanceFilters from './_components/custom-attendance-filters';
import CustomAttendanceList from './_components/custom-attendance-list';

export const metadata: Metadata = { title: 'Attendance' };

const isBackwards = ({ from, to }: AttendanceFilters) => from !== '' && to !== '' && from > to;

const formatTotal = (total: number, { from, to }: AttendanceFilters) =>
  `${total} ${total === 1 ? 'visit' : 'visits'}${from || to ? ' on these days' : ''}${total > 1 ? '. Newest first.' : '.'}`;

const AttendancePage = async ({ searchParams }: PageProps<'/attendance'>) => {
  await requireRole('/attendance');

  const filters = attendanceFiltersSchema.parse(await searchParams);
  const list = isBackwards(filters) ? null : await visitData.listForDesk(filters);

  if (list && list.items.length === 0 && list.total > 0) {
    redirect(`/attendance${toQueryString({ ...filters, page: Math.ceil(list.total / list.size) })}`);
  }

  return (
    <>
      <CustomPageHeader title="Attendance" description={list ? formatTotal(list.total, filters) : undefined} />
      <CustomAttendanceFilters filters={filters} />
      {list ? (
        <CustomAttendanceList list={list} filters={filters} />
      ) : (
        <CustomFormMessage message="Choose a To day on or after the From day." />
      )}
    </>
  );
};

export default AttendancePage;
