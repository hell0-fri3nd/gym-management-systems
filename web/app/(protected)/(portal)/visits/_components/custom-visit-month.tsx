import CustomSection from '@/components/custom/custom-section';
import { formatDate } from '@/lib/format';

import type { VisitMonth } from '../_lib/visit-months';
import CustomVisitRow from './custom-visit-row';

type CustomVisitMonthProps = {
  month: VisitMonth;
};

const formatVisits = (count: number) => (count === 1 ? '1 visit' : `${count} visits`);

const CustomVisitMonth = ({ month: { month, visits, is_complete: isComplete } }: CustomVisitMonthProps) => (
  <CustomSection
    title={formatDate(month, { month: 'long', year: 'numeric' })}
    action={isComplete ? formatVisits(visits.length) : undefined}
  >
    <ul className="flex flex-col">
      {visits.map((visit) => (
        <CustomVisitRow key={visit.id} visit={visit} />
      ))}
    </ul>
  </CustomSection>
);

export default CustomVisitMonth;
