import Link from 'next/link';
import { SearchX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ActivityEntry, ActivityFilters } from '@/types/account';

import CustomActivityFilters from './custom-activity-filters';

type CustomActivityLogProps = {
  entries: ActivityEntry[];
  filters: ActivityFilters;
};

const COLUMNS = ['When', 'Who', 'What', 'Details'] as const;

const CustomActivityLog = ({ entries, filters }: CustomActivityLogProps) => (
  <section aria-label="Activity log" className="flex min-w-0 flex-col gap-4">
    <CustomActivityFilters filters={filters} />
    {entries.length === 0 && (
      <CustomEmptyState
        icon={SearchX}
        title="No activity matches"
        hint="Try another name or action."
        action={
          <Button asChild variant="secondary">
            <Link href="/staff-accounts?tab=activity">Clear filters</Link>
          </Button>
        }
      />
    )}
    {entries.length > 0 && (
      <>
        <div className="hidden lg:block">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {COLUMNS.map((column) => (
                  <TableHead key={column} className="text-muted-foreground first:pl-0">
                    {column}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="border-b">
              {entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="py-3 pl-0 tabular-nums">{entry.time_label}</TableCell>
                  <TableCell className="py-3 font-medium">{entry.actor}</TableCell>
                  <TableCell className="py-3 whitespace-normal">{entry.action}</TableCell>
                  <TableCell className="py-3 whitespace-normal text-muted-foreground">{entry.details}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <ul className="flex flex-col divide-y border-b text-sm lg:hidden">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-1 py-4">
              <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="font-medium">{entry.actor}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{entry.time_label}</span>
              </p>
              <p>{entry.action}</p>
              <p className="text-muted-foreground">{entry.details}</p>
            </li>
          ))}
        </ul>
      </>
    )}
    <p className="text-xs text-muted-foreground">The log can&apos;t be edited or deleted, not even by an Admin.</p>
  </section>
);

export default CustomActivityLog;
