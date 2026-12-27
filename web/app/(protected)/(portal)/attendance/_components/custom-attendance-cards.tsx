import type { AttendanceVisit } from '../_lib/attendance-visit';
import CustomAttendanceCheckOut from './custom-attendance-check-out';
import CustomAttendancePerson from './custom-attendance-person';

type CustomAttendanceCardsProps = {
  visits: AttendanceVisit[];
};

const getRows = (visit: AttendanceVisit) => [
  { label: 'Date', value: visit.date },
  { label: 'Checked in', value: visit.checked_in },
  { label: 'Checked out', value: <CustomAttendanceCheckOut visit={visit} /> },
  { label: 'Stayed', value: visit.stay },
  { label: 'How', value: visit.how },
];

const CustomAttendanceCards = ({ visits }: CustomAttendanceCardsProps) => (
  <ul aria-label="Visits" className="flex flex-col lg:hidden">
    {visits.map((visit) => (
      <li key={visit.id} className="flex flex-col gap-3 border-b py-4 text-sm first:pt-0">
        <CustomAttendancePerson visit={visit} />
        <dl className="flex flex-col gap-2">
          {getRows(visit).map((row) => (
            <div key={row.label} className="flex justify-between gap-4">
              <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
              <dd className="min-w-0 text-right tabular-nums wrap-break-word">{row.value}</dd>
            </div>
          ))}
        </dl>
      </li>
    ))}
  </ul>
);

export default CustomAttendanceCards;
