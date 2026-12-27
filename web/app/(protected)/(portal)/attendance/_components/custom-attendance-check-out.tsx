import type { AttendanceVisit } from '../_lib/attendance-visit';

type CustomAttendanceCheckOutProps = {
  visit: AttendanceVisit;
};

const CustomAttendanceCheckOut = ({
  visit: { checked_out: checkedOut, open_label: openLabel },
}: CustomAttendanceCheckOutProps) =>
  checkedOut ? (
    <span className="tabular-nums">{checkedOut}</span>
  ) : (
    <span className="text-muted-foreground">{openLabel}</span>
  );

export default CustomAttendanceCheckOut;
