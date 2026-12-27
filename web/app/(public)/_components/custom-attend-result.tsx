import { CircleCheck, LogOut } from 'lucide-react';

import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomVisitDuration from '@/components/custom/custom-visit-duration';
import CustomVisitTime from '@/components/custom/custom-visit-time';
import { Button } from '@/components/ui/button';
import { formatLongDate } from '@/lib/format';
import { getMinutesBetween } from '@/lib/visit-length';
import type { AttendVisit } from '@/types/visit';

import CustomAttendScreen from './custom-attend-screen';

type CustomAttendResultProps = {
  visit: AttendVisit;
  today: string;
  isReturning: boolean;
  isPending: boolean;
  error: string | null;
  onCheckOut: () => void;
  onReset: () => void;
};

const NOTE_CLASS = 'text-center text-sm text-muted-foreground';
const WAITING_NOTE = 'This screen changes by itself when staff are done.';

const CustomAttendResult = ({
  visit: { state, name, requested_at, leave_requested_at, checked_in_at, checked_out_at },
  today,
  isReturning,
  isPending,
  error,
  onCheckOut,
  onReset,
}: CustomAttendResultProps) => {
  const firstName = name.split(/\s+/).at(0) ?? name;
  const enteredAt = checked_in_at ?? requested_at;

  if (state === 'waiting') {
    return (
      <CustomAttendScreen
        isWaiting
        title="Show this screen at the desk"
        detail={
          <>
            Sent at <CustomVisitTime at={requested_at} />, {formatLongDate(today)}
          </>
        }
        name={name}
        message="Guests pay the day pass there. Staff check you in right after."
      >
        <p className={NOTE_CLASS}>{WAITING_NOTE}</p>
      </CustomAttendScreen>
    );
  }

  if (state === 'waiting_to_leave') {
    return (
      <CustomAttendScreen
        isWaiting
        title="Stop at the desk on your way out"
        detail={
          <>
            Sent at <CustomVisitTime at={leave_requested_at ?? requested_at} />
          </>
        }
        name={name}
        message="Staff check that everything is paid, then check you out."
      >
        <p className={NOTE_CLASS}>{WAITING_NOTE}</p>
      </CustomAttendScreen>
    );
  }

  if (state === 'checked_out' && checked_out_at) {
    return (
      <CustomAttendScreen
        icon={<LogOut aria-hidden="true" className="size-12" />}
        title="You’re checked out"
        detail={
          <>
            <CustomVisitTime at={checked_out_at} />. You were here{' '}
            <CustomVisitDuration minutes={getMinutesBetween(enteredAt, checked_out_at)} />.
          </>
        }
        message={`Thanks, ${firstName}. See you next time.`}
      >
        <p className={NOTE_CLASS}>This phone no longer keeps your visit.</p>
      </CustomAttendScreen>
    );
  }

  if (!isReturning) {
    return (
      <CustomAttendScreen
        icon={<CircleCheck aria-hidden="true" className="size-12 text-active" />}
        title="You’re checked in"
        detail={
          <>
            <CustomVisitTime at={enteredAt} />, {formatLongDate(today)}
          </>
        }
        name={name}
        message="Enjoy your workout."
      >
        <p className={NOTE_CLASS}>Leaving? Scan the same QR again on this phone to check out.</p>
      </CustomAttendScreen>
    );
  }

  return (
    <CustomAttendScreen
      title="You’re checked in"
      detail={
        <>
          Since <CustomVisitTime at={enteredAt} /> today
        </>
      }
      name={name}
      message="Leaving now? Check out here. Guests, stop at the desk on your way out."
    >
      {error && <CustomFormMessage message={error} />}
      <Button className="w-full" disabled={isPending} onClick={onCheckOut}>
        {isPending ? 'Checking out…' : 'Check out'}
      </Button>
      <p className={NOTE_CLASS}>
        Not {firstName}?{' '}
        <button
          type="button"
          disabled={isPending}
          className="min-h-6 font-medium text-foreground underline underline-offset-4"
          onClick={onReset}
        >
          Check in someone else
        </button>
      </p>
    </CustomAttendScreen>
  );
};

export default CustomAttendResult;
