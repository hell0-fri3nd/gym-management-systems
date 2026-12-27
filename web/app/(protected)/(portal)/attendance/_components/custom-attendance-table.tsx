import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import type { AttendanceVisit } from '../_lib/attendance-visit';
import CustomAttendanceCheckOut from './custom-attendance-check-out';
import CustomAttendancePerson from './custom-attendance-person';

const COLUMNS = ['Name', 'Date', 'Checked in', 'Checked out', 'Stayed', 'How'] as const;

type CustomAttendanceTableProps = {
  visits: AttendanceVisit[];
};

const CustomAttendanceTable = ({ visits }: CustomAttendanceTableProps) => (
  <div className="hidden border-b lg:block">
    <Table aria-label="Visits">
      <TableHeader>
        <TableRow>
          {COLUMNS.map((column) => (
            <TableHead key={column} className="text-muted-foreground first:pl-0 last:pr-0">
              {column}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {visits.map((visit) => (
          <TableRow key={visit.id}>
            <TableCell className="py-3 pl-0 whitespace-normal">
              <CustomAttendancePerson visit={visit} />
            </TableCell>
            <TableCell className="py-3 tabular-nums">{visit.date}</TableCell>
            <TableCell className="py-3 tabular-nums">{visit.checked_in}</TableCell>
            <TableCell className="py-3">
              <CustomAttendanceCheckOut visit={visit} />
            </TableCell>
            <TableCell className="py-3 tabular-nums">{visit.stay}</TableCell>
            <TableCell className="py-3 pr-0 whitespace-normal text-muted-foreground">{visit.how}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);

export default CustomAttendanceTable;
