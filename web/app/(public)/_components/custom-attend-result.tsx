import { CircleCheck, LogOut } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { formatLongDate, formatPeso } from '@/lib/format';
import type { AttendSample } from '@/types/visit';

import CustomAttendScreen from './custom-attend-screen';
import CustomVisitDuration from '@/components/custom/custom-visit-duration';
import CustomVisitTime from '@/components/custom/custom-visit-time';

export type AttendResult = 'desk-check-in' | 'checked-in' | 'check-out' | 'desk-check-out' | 'checked-out';

type CustomAttendResultProps = {
  result: AttendResult;
  name: string;
  sample: AttendSample;
  onCheckOut: () => void;
  onReset: () => void;
};

const NOTE_CLASS = 'text-center text-sm text-muted-foreground';
const WAITING_NOTE = 'This screen changes by itself when staff are done.';

const CustomAttendResult = ({ result, name, sample, onCheckOut, onReset }: CustomAttendResultProps) => {
  const firstName = name.split(/\s+/).at(0) ?? name;

  if (result === 'desk-check-in') {
    return (
      <CustomAttendScreen
        isWaiting
        title="Show this screen at the desk"
        detail={
          <>
            Sent at <CustomVisitTime at={sample.desk_check_in_sent_at} />, {formatLongDate(sample.date)}
          </>
        }
        name={name}
        message={`Pay the ${formatPeso(sample.day_pass_price)} day pass there. Staff check you in right after.`}
      >
        <p className={NOTE_CLASS}>{WAITING_NOTE}</p>
      </CustomAttendScreen>
    );
  }

  if (result === 'checked-in') {
    return (
      <CustomAttendScreen
        icon={<CircleCheck aria-hidden="true" className="size-12 text-active" />}
        title="You’re checked in"
        detail={
          <>
            <CustomVisitTime at={sample.checked_in_at} />, {formatLongDate(sample.date)}
          </>
        }
        name={name}
        message="Enjoy your workout."
      >
        <p className={NOTE_CLASS}>Leaving? Scan the same QR again on this phone to check out.</p>
      </CustomAttendScreen>
    );
  }

  if (result === 'check-out') {
    return (
      <CustomAttendScreen
        title="You’re checked in"
        detail={
          <>
            Since <CustomVisitTime at={sample.checked_in_at} /> today
          </>
        }
        name={name}
        message="Leaving now? Check out here. Guests, stop at the desk on your way out."
      >
        <Button className="w-full" onClick={onCheckOut}>
          Check out
        </Button>
        <p className={NOTE_CLASS}>
          Not {firstName}?{' '}
          <button
            type="button"
            className="min-h-6 font-medium text-foreground underline underline-offset-4"
            onClick={onReset}
          >
            Check in someone else
          </button>
        </p>
      </CustomAttendScreen>
    );
  }

  if (result === 'desk-check-out') {
    return (
      <CustomAttendScreen
        isWaiting
        title="Stop at the desk on your way out"
        detail={
          <>
            Sent at <CustomVisitTime at={sample.desk_check_out_sent_at} />
          </>
        }
        name={name}
        message="Staff check that everything is paid, then check you out."
      >
        <p className={NOTE_CLASS}>{WAITING_NOTE}</p>
      </CustomAttendScreen>
    );
  }

  return (
    <CustomAttendScreen
      icon={<LogOut aria-hidden="true" className="size-12" />}
      title="You’re checked out"
      detail={
        <>
          <CustomVisitTime at={sample.checked_out_at} />. You were here <CustomVisitDuration minutes={sample.minutes} />.
        </>
      }
      message={`Thanks, ${firstName}. See you next time.`}
    >
      <p className={NOTE_CLASS}>This phone no longer keeps your visit.</p>
    </CustomAttendScreen>
  );
};

export default CustomAttendResult;
