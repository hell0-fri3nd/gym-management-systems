'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { formatShortWhen } from '@/lib/coaching-dates';
import { canReturnSession } from '@/lib/coaching-slots';
import type { BookableCoach, MemberCoaching, MemberSession, TimeSlot } from '@/types/coaching';

import CustomBookSession from './custom-book-session';
import CustomMySessions from './custom-my-sessions';

type CustomMemberCoachingProps = {
  tab: 'book' | 'sessions';
  initialCoaching: MemberCoaching;
};

const getFirstName = (name = '') => name.split(' ')[0];

const CustomMemberCoaching = ({ tab, initialCoaching }: CustomMemberCoachingProps) => {
  const [coaching, setCoaching] = useState(initialCoaching);
  const { pack, coaches } = coaching;
  const packCoach = coaches.find(({ id }) => id === pack.coach_id);
  const leftLabel = `${pack.sessions_left} ${pack.sessions_left === 1 ? 'session' : 'sessions'} left`;

  const handleReserve = (coach: BookableCoach, slot: TimeSlot) => {
    setCoaching((current) => ({
      ...current,
      pack: { ...current.pack, sessions_left: current.pack.sessions_left - 1 },
      sessions: [
        ...current.sessions,
        {
          id: `reserved-${current.sessions.length}`,
          coach_id: coach.id,
          session_type: coach.session_type,
          date: slot.date,
          start_time: slot.start_time,
          minutes: slot.minutes,
          status: 'scheduled',
          is_returned: null,
        },
      ],
    }));
    toast.success('Session booked', {
      description: `${formatShortWhen(slot.date, slot.start_time)} with Coach ${getFirstName(coach.name)}.`,
    });
  };

  const handleCancel = (session: MemberSession) => {
    const isReturned = canReturnSession(session);

    setCoaching((current) => ({
      ...current,
      pack: { ...current.pack, sessions_left: current.pack.sessions_left + (isReturned ? 1 : 0) },
      sessions: current.sessions.map((item) =>
        item.id === session.id ? { ...item, status: 'cancelled', is_returned: isReturned } : item,
      ),
    }));
    toast.success('Session cancelled', {
      description: isReturned ? 'You got the session back.' : 'It counts as used.',
    });
  };

  return (
    <>
      <CustomPageHeader
        title="Coaching"
        description={`${leftLabel} of ${pack.session_count}, with Coach ${getFirstName(packCoach?.name)}.`}
      />
      <CustomLinkTabs
        label="Coaching"
        tabs={[
          { label: 'Book a session', href: '/coaching', isActive: tab === 'book' },
          { label: 'My sessions', href: '/coaching?tab=sessions', isActive: tab === 'sessions' },
        ]}
      />
      {tab === 'book' ? (
        <CustomBookSession coaching={coaching} onReserve={handleReserve} />
      ) : (
        <CustomMySessions coaching={coaching} onCancel={handleCancel} />
      )}
    </>
  );
};

export default CustomMemberCoaching;
