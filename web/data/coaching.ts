import 'server-only';

import type { Availability, CoachClient, CoachSchedule, CoachSession, MemberCoaching, MemberSession, TimeSlot } from '@/types/coaching';

const createWeekly = (weekday: number, start_time: string, end_time: string): Availability => ({
  id: `${weekday}-${start_time}`,
  weekday,
  available_date: null,
  start_time,
  end_time,
  session_minutes: 60,
});

const PAOLO_AVAILABILITIES: Availability[] = [
  ...[1, 2, 3].flatMap((weekday) => [
    createWeekly(weekday, '07:00', '10:00'),
    createWeekly(weekday, '13:00', '14:00'),
    createWeekly(weekday, '16:00', '19:00'),
  ]),
  createWeekly(4, '07:00', '10:00'),
  createWeekly(4, '13:00', '14:00'),
  createWeekly(5, '09:00', '10:00'),
  createWeekly(5, '13:00', '14:00'),
  createWeekly(5, '16:00', '19:00'),
  createWeekly(6, '07:00', '10:00'),
  createWeekly(6, '13:00', '14:00'),
];

const TRINA_AVAILABILITIES: Availability[] = [1, 2, 3, 4, 5, 6].map((weekday) =>
  createWeekly(weekday, '14:00', '18:00'),
);

const createClient = (
  id: string,
  name: string,
  sessions_left: number,
  package_name: string,
  membership_ends_on: string,
): CoachClient => ({ id, name, sessions_left, session_count: 10, package_name, membership_ends_on });

const SAMPLE_CLIENTS: CoachClient[] = [
  createClient('maria-santos', 'Maria Santos', 6, 'Monthly', '2026-12-31'),
  createClient('jun-reyes', 'Jun Reyes', 4, 'Monthly', '2027-01-18'),
  createClient('ana-garcia', 'Ana Garcia', 9, 'Annual', '2027-08-14'),
  createClient('liza-tan', 'Liza Tan', 7, 'Monthly', '2027-01-22'),
  createClient('carlo-dizon', 'Carlo Dizon', 3, 'Monthly', '2027-01-26'),
  createClient('noel-bautista', 'Noel Bautista', 5, 'Monthly', '2027-01-12'),
];

const createCoachSession = (
  client_id: string,
  session_type: string,
  date: string,
  start_time: string,
  minutes = 60,
  status: CoachSession['status'] = 'scheduled',
  booked_on = '2026-12-24',
): CoachSession => ({
  id: `${client_id}-${date}`,
  client_id,
  session_type,
  date,
  start_time,
  minutes,
  status,
  booked_on,
});

const SAMPLE_COACH_SESSIONS: CoachSession[] = [
  createCoachSession('maria-santos', 'Strength', '2026-12-15', '07:00', 60, 'done', '2026-12-12'),
  createCoachSession('maria-santos', 'Strength', '2026-12-19', '07:00', 60, 'missed', '2026-12-12'),
  createCoachSession('maria-santos', 'Strength', '2026-12-22', '07:00', 60, 'done', '2026-12-19'),
  createCoachSession('maria-santos', 'Strength', '2026-12-26', '07:00', 60, 'done', '2026-12-22'),
  createCoachSession('maria-santos', 'Strength', '2026-12-28', '07:00'),
  createCoachSession('jun-reyes', 'Strength', '2026-12-29', '07:00'),
  createCoachSession('ana-garcia', 'Mobility', '2026-12-29', '13:00', 45),
  createCoachSession('liza-tan', 'Strength', '2026-12-30', '18:00'),
  createCoachSession('maria-santos', 'Strength', '2026-12-31', '07:00'),
  createCoachSession('carlo-dizon', 'Conditioning', '2027-01-01', '16:00'),
  createCoachSession('noel-bautista', 'Strength', '2027-01-02', '08:00'),
  createCoachSession('ana-garcia', 'Mobility', '2027-01-02', '09:00', 45),
];

const createTaken = (date: string, start_time: string): TimeSlot => ({ date, start_time, minutes: 60 });

const createMemberSession = (date: string, status: MemberSession['status']): MemberSession => ({
  id: `paolo-ramos-${date}`,
  coach_id: 'paolo-ramos',
  session_type: 'Strength',
  date,
  start_time: '07:00',
  minutes: 60,
  status,
  is_returned: null,
});

const SAMPLE_MEMBER_COACHING: MemberCoaching = {
  pack: { coach_id: 'paolo-ramos', sessions_left: 6, session_count: 10 },
  coaches: [
    {
      id: 'paolo-ramos',
      name: 'Paolo Ramos',
      specialty: 'Strength and mobility',
      session_type: 'Strength',
      availabilities: PAOLO_AVAILABILITIES,
      taken: [
        createTaken('2026-12-29', '08:00'),
        createTaken('2026-12-29', '13:00'),
        createTaken('2026-12-30', '18:00'),
        createTaken('2027-01-01', '16:00'),
        createTaken('2027-01-02', '08:00'),
        createTaken('2027-01-02', '09:00'),
      ],
    },
    {
      id: 'trina-uy',
      name: 'Trina Uy',
      specialty: 'Conditioning',
      session_type: 'Conditioning',
      availabilities: TRINA_AVAILABILITIES,
      taken: [createTaken('2026-12-29', '15:00'), createTaken('2026-12-31', '14:00')],
    },
  ],
  sessions: [
    createMemberSession('2026-12-28', 'scheduled'),
    createMemberSession('2026-12-31', 'scheduled'),
    createMemberSession('2026-12-26', 'done'),
    createMemberSession('2026-12-22', 'done'),
    createMemberSession('2026-12-19', 'missed'),
    createMemberSession('2026-12-15', 'done'),
  ],
};

export const coachingData = {
  getCoachSchedule: async (): Promise<CoachSchedule> => ({
    availabilities: PAOLO_AVAILABILITIES,
    sessions: SAMPLE_COACH_SESSIONS,
    clients: SAMPLE_CLIENTS,
  }),
  getMemberCoaching: async (): Promise<MemberCoaching> => SAMPLE_MEMBER_COACHING,
};
