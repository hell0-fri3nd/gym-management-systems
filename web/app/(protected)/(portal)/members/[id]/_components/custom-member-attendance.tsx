import { CalendarX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import { formatDate, formatLongDate, SAMPLE_TODAY } from '@/lib/format';
import type { MemberVisit } from '@/types/member';

import CustomRecordTable from '../../_components/custom-record-table';
import { formatGymTime, getGymDate } from '../../_lib/format-visit';

type CustomMemberAttendanceProps = {
  visits: MemberVisit[];
  total: number;
};

const COLUMNS = [
  { key: 'date', label: 'Date' },
  { key: 'checked_in', label: 'Checked in' },
  { key: 'checked_out', label: 'Checked out' },
  { key: 'how', label: 'How' },
];

const METHOD_LABELS = {
  app: 'App',
  form: 'Attendance page',
  staff: 'By name',
} as const satisfies Record<MemberVisit['method'], string>;

const formatMethod = ({ method, handled_by: handledBy }: MemberVisit) =>
  handledBy ? `${METHOD_LABELS[method]}, ${handledBy}` : METHOD_LABELS[method];

const CustomMemberAttendance = ({ visits, total }: CustomMemberAttendanceProps) => (
  <CustomSection
    title={formatDate(SAMPLE_TODAY, { month: 'long', year: 'numeric' })}
    action={`${total} ${total === 1 ? 'visit' : 'visits'}`}
  >
    {visits.length > 0 ? (
      <>
        <CustomRecordTable
          label="Visits"
          columns={COLUMNS}
          rows={visits.map((visit) => ({
            id: visit.id,
            cells: {
              date: formatLongDate(getGymDate(visit.checked_in_at)),
              checked_in: <span className="tabular-nums">{formatGymTime(visit.checked_in_at)}</span>,
              checked_out: visit.checked_out_at ? (
                <span className="tabular-nums">{formatGymTime(visit.checked_out_at)}</span>
              ) : (
                <span className="text-muted-foreground">Not checked out</span>
              ),
              how: <span className="text-muted-foreground">{formatMethod(visit)}</span>,
            },
          }))}
        />
        <p className="text-sm text-muted-foreground">
          Showing {visits.length} of {total}. Visits left open close by themselves at closing time.
        </p>
      </>
    ) : (
      <CustomEmptyState icon={CalendarX} title="No visits yet" hint="Visits show up here after a check-in." />
    )}
  </CustomSection>
);

export default CustomMemberAttendance;
