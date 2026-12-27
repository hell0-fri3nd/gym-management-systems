import type { ReactNode } from 'react';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

type CustomReportTableProps = {
  label: string;
  columns: string[];
  rows: { id: string; title: string; cells: ReactNode[] }[];
  isLastColumnRight?: boolean;
};

const CustomReportTable = ({ label, columns, rows, isLastColumnRight = false }: CustomReportTableProps) => {
  const [titleColumn, ...valueColumns] = columns;
  const lastColumn = columns.at(-1);
  const getAlignment = (column: string) => cn(isLastColumnRight && column === lastColumn && 'text-right');

  return (
    <>
      <div className="hidden lg:block">
        <Table aria-label={label}>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column}
                  scope="col"
                  className={cn('text-muted-foreground first:pl-0 last:pr-0', getAlignment(column))}
                >
                  {column}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableHead scope="row" className="py-3.5 pl-0 font-normal">
                  {row.title}
                </TableHead>
                {valueColumns.map((column, index) => (
                  <TableCell
                    key={column}
                    className={cn('py-3.5 whitespace-normal tabular-nums last:pr-0', getAlignment(column))}
                  >
                    {row.cells[index]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul aria-label={label} className="divide-y border-b lg:hidden">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-col gap-3 py-4 text-sm first:pt-0">
            <p className="font-medium">
              <span className="sr-only">{titleColumn}: </span>
              {row.title}
            </p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
              {valueColumns.map((column, index) => (
                <div key={column} className="flex min-w-0 flex-col gap-1">
                  <dt className="text-xs text-muted-foreground">{column}</dt>
                  <dd className="tabular-nums">{row.cells[index]}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
};

export default CustomReportTable;
