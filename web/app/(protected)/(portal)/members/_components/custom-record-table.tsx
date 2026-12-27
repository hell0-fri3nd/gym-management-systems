import type { ReactNode } from 'react';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

type CustomRecordTableProps = {
  label: string;
  columns: { key: string; label: string; slot?: 'title' | 'action' }[];
  rows: { id: string; cells: Record<string, ReactNode> }[];
  isFramed?: boolean;
};

const CustomRecordTable = ({ label, columns, rows, isFramed = false }: CustomRecordTableProps) => {
  const titleColumn = columns.find((column) => column.slot === 'title');
  const actionColumn = columns.find((column) => column.slot === 'action');
  const detailColumns = columns.filter((column) => !column.slot);
  const edgeClasses = isFramed ? 'first:pl-4 last:pr-4' : 'first:pl-0 last:pr-0';

  return (
    <>
      <div className={cn('hidden lg:block', isFramed && 'overflow-hidden rounded-xl border')}>
        <Table aria-label={label}>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead key={column.key} className={cn('text-muted-foreground last:text-right', edgeClasses)}>
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className={cn(!isFramed && '[&_tr:last-child]:border-b')}>
            {rows.map((row) => (
              <TableRow key={row.id}>
                {columns.map((column) => (
                  <TableCell key={column.key} className={cn('py-3 whitespace-normal last:text-right', edgeClasses)}>
                    {row.cells[column.key]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul aria-label={label} className="flex flex-col divide-y border-b lg:hidden">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-col gap-3 py-4 first:pt-0">
            {titleColumn && (
              <div className="flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">{row.cells[titleColumn.key]}</div>
                {actionColumn && <div className="shrink-0">{row.cells[actionColumn.key]}</div>}
              </div>
            )}
            <dl className="flex flex-col gap-3 text-sm">
              {detailColumns.map((column, position) => (
                <div key={column.key} className="flex items-center justify-between gap-4">
                  <dt className="shrink-0 text-muted-foreground">{column.label}</dt>
                  <dd className={cn('min-w-0 text-right wrap-break-word', position === 0 && !titleColumn && 'font-medium')}>
                    {row.cells[column.key]}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
};

export default CustomRecordTable;
