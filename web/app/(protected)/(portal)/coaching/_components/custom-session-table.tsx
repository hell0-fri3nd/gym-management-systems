'use client';

import type { ReactNode } from 'react';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatWhen } from '@/lib/coaching-dates';
import type { MemberSession } from '@/types/coaching';

type CustomSessionTableProps = {
  sessions: MemberSession[];
  getCoachName: (coachId: string) => string;
  lastColumn: ReactNode;
  renderLast: (session: MemberSession) => ReactNode;
};

const HEAD_CLASSES = 'px-0 pr-4 text-xs text-muted-foreground';
const CELL_CLASSES = 'px-0 py-3 pr-4';

const CustomSessionTable = ({ sessions, getCoachName, lastColumn, renderLast }: CustomSessionTableProps) => (
  <>
    <div className="hidden lg:block">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className={HEAD_CLASSES}>When</TableHead>
            <TableHead className={HEAD_CLASSES}>Coach</TableHead>
            <TableHead className={HEAD_CLASSES}>Session</TableHead>
            <TableHead className="px-0 text-right text-xs text-muted-foreground">{lastColumn}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((session) => (
            <TableRow key={session.id}>
              <TableCell className={CELL_CLASSES}>{formatWhen(session.date, session.start_time)}</TableCell>
              <TableCell className={CELL_CLASSES}>{getCoachName(session.coach_id)}</TableCell>
              <TableCell className={CELL_CLASSES}>
                {session.session_type}, {session.minutes} min
              </TableCell>
              <TableCell className="px-0 py-3 text-right">{renderLast(session)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    <ul className="flex flex-col divide-y border-y text-sm lg:hidden">
      {sessions.map((session) => (
        <li key={session.id} className="flex items-center justify-between gap-4 py-3">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-medium">{formatWhen(session.date, session.start_time)}</span>
            <span className="text-muted-foreground">
              {getCoachName(session.coach_id)}. {session.session_type}, {session.minutes} min
            </span>
          </div>
          <div className="shrink-0">{renderLast(session)}</div>
        </li>
      ))}
    </ul>
  </>
);

export default CustomSessionTable;
