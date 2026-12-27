import { CircleX, LogOut } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { AttendVisit } from '@/types/visit';

import CustomAttendScreen from './custom-attend-screen';

type CustomAttendEndedProps = {
  visit: AttendVisit;
  onReset: () => void;
};

const CustomAttendEnded = ({ visit: { state, name }, onReset }: CustomAttendEndedProps) => {
  const wasWaiting = state === 'waiting';
  const Icon = wasWaiting ? CircleX : LogOut;

  return (
    <CustomAttendScreen
      icon={<Icon aria-hidden="true" className="size-12" />}
      title={wasWaiting ? 'You’re not checked in' : 'You’re checked out'}
      detail={wasWaiting ? 'The front desk took this off the waiting list.' : 'The front desk ended this visit.'}
      name={name}
      message={wasWaiting ? 'Ask at the desk, or send the form again.' : 'Thanks. See you next time.'}
    >
      <Button variant="secondary" className="w-full" onClick={onReset}>
        Check in again
      </Button>
    </CustomAttendScreen>
  );
};

export default CustomAttendEnded;
