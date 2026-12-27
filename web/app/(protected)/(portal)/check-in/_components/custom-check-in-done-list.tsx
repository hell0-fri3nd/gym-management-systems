import CustomSection from '@/components/custom/custom-section';
import type { DeskVisit } from '@/types/check-in';

import { getDoneCopy } from '../_lib/check-in-format';
import CustomCheckInPerson from './custom-check-in-person';

type CustomCheckInDoneListProps = {
  visits: DeskVisit[];
  today: string;
};

const CustomCheckInDoneList = ({ visits, today }: CustomCheckInDoneListProps) => (
  <CustomSection title="Done today" action="Newest first">
    {visits.length === 0 ? (
      <p className="border-t py-4 text-sm text-muted-foreground">Nobody has checked in yet today.</p>
    ) : (
      <ul>
        {visits.map((visit) => {
          const { detail, tone, label } = getDoneCopy(visit, today);

          return (
            <CustomCheckInPerson
              key={visit.id}
              name={visit.person?.name ?? visit.name}
              detail={detail}
              tone={tone}
              status={label}
            />
          );
        })}
      </ul>
    )}
  </CustomSection>
);

export default CustomCheckInDoneList;
