import { CalendarX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import { formatGymTime, toGymDate } from '@/lib/clock';
import { formatDate } from '@/lib/format';
import type { MemberVisit, MemberVisitPage } from '@/types/member';

import CustomRecordPagination from '../../_components/custom-record-pagination';
import CustomRecordTable from '../../_components/custom-record-table';

type CustomMemberAttendanceProps = {
  list: MemberVisitPage;
  getHref: (page: number) => string;
};

const COLUMNS = [
  { key: 'date', label: 'Date' },
  { key: 'checked_in', label: 'Checked in' },
  { key: 'checked_out', label: 'Checked out' },
  { key: 'how', label: 'How' },
];

const METHOD_LABELS = {
  app: 'App',
  qr_form: 'Attendance page',
  staff: 'By name',
} as const satisfies Record<MemberVisit['method'], string>;

const formatVisitDate = (instant: string) =>
  formatDate(toGymDate(instant), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

const formatMethod = ({ method, handled_by: handledBy }: MemberVisit) =>
  handledBy ? `${METHOD_LABELS[method]}, ${handledBy.name}` : METHOD_LABELS[method];

const CustomMemberAttendance = ({ list, getHref }: CustomMemberAttendanceProps) => (
  <CustomSection title="Visits" action={`${list.total} ${list.total === 1 ? 'visit' : 'visits'}`}>
    {list.items.length > 0 ? (
      <>
        <CustomRecordTable
          label="Visits"
          columns={COLUMNS}
          rows={list.items.map((visit) => ({
            id: visit.id,
            cells: {
              date: visit.checked_in_at ? formatVisitDate(visit.checked_in_at) : '—',
              checked_in: (
                <span className="tabular-nums">{visit.checked_in_at ? formatGymTime(visit.checked_in_at) : '—'}</span>
              ),
              checked_out: visit.checked_out_at ? (
                <span className="tabular-nums">{formatGymTime(visit.checked_out_at)}</span>
              ) : (
                <span className="text-muted-foreground">Not checked out</span>
              ),
              how: <span className="text-muted-foreground">{formatMethod(visit)}</span>,
            },
          }))}
        />
        <p className="text-sm text-muted-foreground">Visits left open close by themselves at closing time.</p>
        <CustomRecordPagination list={list} getHref={getHref} />
      </>
    ) : (
      <CustomEmptyState icon={CalendarX} title="No visits yet" hint="Visits show up here after a check-in." />
    )}
  </CustomSection>
);

export default CustomMemberAttendance;
