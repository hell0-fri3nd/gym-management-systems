import CustomSection from '@/components/custom/custom-section';
import type { DoneVisit } from '@/types/check-in';

import { getDoneCopy } from '../_lib/check-in-format';
import CustomCheckInPerson from './custom-check-in-person';

type CustomCheckInDoneListProps = {
  visits: DoneVisit[];
};

const CustomCheckInDoneList = ({ visits }: CustomCheckInDoneListProps) => (
  <CustomSection title="Done today" action="Newest first">
    {visits.length === 0 ? (
      <p className="border-t py-4 text-sm text-muted-foreground">Nobody has checked in yet today.</p>
    ) : (
      <ul>
        {visits.map((visit) => {
          const copy = getDoneCopy(visit);

          return (
            <CustomCheckInPerson
              key={visit.id}
              name={visit.name}
              detail={copy.detail}
              tone={copy.tone}
              status={copy.label}
            />
          );
        })}
      </ul>
    )}
  </CustomSection>
);

export default CustomCheckInDoneList;
