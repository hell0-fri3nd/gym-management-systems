import Link from 'next/link';

import type { AttendanceVisit } from '../_lib/attendance-visit';

type CustomAttendancePersonProps = {
  visit: AttendanceVisit;
};

const CustomAttendancePerson = ({
  visit: { name, person_label: personLabel, member_href: memberHref },
}: CustomAttendancePersonProps) => (
  <div className="flex min-w-0 flex-col items-start">
    {memberHref ? (
      <Link
        href={memberHref}
        className="relative inline-flex min-h-6 max-w-full items-center font-medium wrap-anywhere underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-2.5 hover:underline"
      >
        {name}
      </Link>
    ) : (
      <span className="inline-flex min-h-6 max-w-full items-center font-medium wrap-anywhere">{name}</span>
    )}
    {personLabel && <span className="text-muted-foreground">{personLabel}</span>}
  </div>
);

export default CustomAttendancePerson;
