import { formatGymTime, toGymDate } from '@/lib/clock';
import { formatDate } from '@/lib/format';
import { formatMinutes, getMinutesBetween } from '@/lib/visit-length';
import type { DeskVisit } from '@/types/check-in';

const METHOD_LABELS = {
  app: 'App',
  qr_form: 'Attendance page',
  staff: 'By name',
} as const satisfies Record<DeskVisit['method'], string>;

const PERSON_LABELS = { member: 'Member', guest: 'Guest' } as const;

export type AttendanceVisit = {
  id: string;
  name: string;
  person_label: string | null;
  member_href: string | null;
  date: string;
  checked_in: string;
  checked_out: string | null;
  open_label: string;
  stay: string;
  how: string;
};

export const describeVisit = (visit: DeskVisit): AttendanceVisit => {
  const { id, person, method, state, handled_by: handledBy, checked_out_at: leftAt } = visit;
  const enteredAt = visit.checked_in_at ?? visit.requested_at;

  return {
    id,
    name: person?.name ?? visit.name,
    person_label: person && PERSON_LABELS[person.type],
    member_href: person?.type === 'member' ? `/members/${person.id}?tab=attendance` : null,
    date: formatDate(toGymDate(enteredAt), { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }),
    checked_in: formatGymTime(enteredAt),
    checked_out: leftAt && formatGymTime(leftAt),
    open_label: state === 'closed' ? 'No check-out' : 'No check-out yet',
    stay: leftAt ? formatMinutes(getMinutesBetween(enteredAt, leftAt)) : '—',
    how: handledBy ? `${METHOD_LABELS[method]}, ${handledBy.name}` : METHOD_LABELS[method],
  };
};
