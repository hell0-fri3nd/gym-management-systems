import CustomSection from '@/components/custom/custom-section';
import { formatDate } from '@/lib/format';
import type { VisitMonth } from '@/types/visit';

import CustomVisitRow from './custom-visit-row';

type CustomVisitMonthProps = {
  month: VisitMonth;
  isLatest: boolean;
};

const CustomVisitMonth = ({ month, isLatest }: CustomVisitMonthProps) => (
  <CustomSection
    title={formatDate(month.month, { month: 'long', year: 'numeric' })}
    action={`${month.total} visits`}
  >
    <ul className="flex flex-col">
      {month.visits.map((visit) => (
        <CustomVisitRow key={visit.id} visit={visit} />
      ))}
    </ul>
    <p className="text-sm text-muted-foreground">
      Showing {month.visits.length} of {month.total}.
      {isLatest && ' Older visits load as you scroll. Visits left open close at 10 PM.'}
    </p>
  </CustomSection>
);

export default CustomVisitMonth;
