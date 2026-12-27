import Link from 'next/link';
import { CalendarX, SearchX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPager from '@/components/custom/custom-pager';
import { Button } from '@/components/ui/button';
import type { DeskVisitPage } from '@/types/check-in';
import type { AttendanceFilters } from '@/types/visit';

import { describeVisit } from '../_lib/attendance-visit';
import CustomAttendanceCards from './custom-attendance-cards';
import CustomAttendanceTable from './custom-attendance-table';

type CustomAttendanceListProps = {
  list: DeskVisitPage;
  filters: AttendanceFilters;
};

const CustomAttendanceList = ({
  list: { items, page, size, total },
  filters: { from, to },
}: CustomAttendanceListProps) => {
  const visits = items.map(describeVisit);

  if (visits.length === 0 && (from || to)) {
    return (
      <CustomEmptyState
        icon={SearchX}
        title="No visits on these days"
        hint="Choose other days, or see every visit."
        action={
          <Button asChild variant="secondary">
            <Link href="/attendance">Clear filters</Link>
          </Button>
        }
      />
    );
  }

  if (visits.length === 0) {
    return (
      <CustomEmptyState
        icon={CalendarX}
        title="No visits yet"
        hint="Visits show up here after a check-in."
        action={
          <Button asChild variant="secondary">
            <Link href="/check-in">Check someone in</Link>
          </Button>
        }
      />
    );
  }

  return (
    <section aria-label="Visits" className="flex min-w-0 flex-col gap-6">
      <CustomAttendanceTable visits={visits} />
      <CustomAttendanceCards visits={visits} />
      <p className="text-sm text-muted-foreground">Visits left open close by themselves at closing time.</p>
      <CustomPager label="Visit pages" path="/attendance" params={{ from, to }} page={page} size={size} total={total} />
    </section>
  );
};

export default CustomAttendanceList;
