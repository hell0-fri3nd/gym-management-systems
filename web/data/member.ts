import 'server-only';

import { addDays, SAMPLE_TODAY } from '@/lib/format';
import type { Member, MemberActivity, MemberFilters, MemberList, MemberStatus } from '@/types/member';

const PAGE_SIZE = 7;
const DAY_MS = 86_400_000;
const EXPIRING_DAYS = 7;

const SAMPLE_COUNTS = { all: 260, active: 248, expiring: 6, expired: 6 } as const;

const SAMPLE_PACKAGES = {
  weekly: { name: 'Weekly', length: 7, price: '500.00' },
  monthly: { name: 'Monthly', length: 30, price: '1500.00' },
  annual: { name: 'Annual', length: 365, price: '9000.00' },
} as const;

type MemberSeed = Omit<Member, 'package_id' | 'package_name' | 'days_left' | 'status'> & {
  package_id: keyof typeof SAMPLE_PACKAGES;
  visits_this_month: number;
  visits_last_month: number;
};

const SAMPLE_SEEDS: MemberSeed[] = [
  {
    id: 'carlo-dizon', account_number: 'GYM-00217', full_name: 'Carlo Dizon', contact_number: '09175550142',
    email: 'carlo.dizon@email.com', birth_date: '1991-08-17', emergency_contact_name: 'Nina Dizon',
    emergency_contact_number: '09185550121', joined_on: '2025-06-24', package_id: 'monthly', ends_on: '2026-12-20',
    last_visit_on: '2026-12-18', visits_this_month: 7, visits_last_month: 9,
  },
  {
    id: 'jun-reyes', account_number: 'GYM-00356', full_name: 'Jun Reyes', contact_number: '09205550109',
    email: 'jun.reyes@email.com', birth_date: '1988-01-30', emergency_contact_name: 'Alma Reyes',
    emergency_contact_number: '09185550133', joined_on: '2026-02-11', package_id: 'monthly', ends_on: '2026-12-28',
    last_visit_on: '2026-12-26', visits_this_month: 12, visits_last_month: 12,
  },
  {
    id: 'ana-garcia', account_number: 'GYM-00098', full_name: 'Ana Garcia', contact_number: '09195550163',
    email: 'ana.garcia@email.com', birth_date: '1996-11-05', emergency_contact_name: 'Luis Garcia',
    emergency_contact_number: '09185550158', joined_on: '2024-12-31', package_id: 'annual', ends_on: '2026-12-30',
    last_visit_on: '2026-12-24', visits_this_month: 10, visits_last_month: 8,
  },
  {
    id: 'maria-santos', account_number: 'GYM-00412', full_name: 'Maria Santos', contact_number: '09175550188',
    email: 'maria.santos@email.com', birth_date: '1994-06-02', emergency_contact_name: 'Rosa Santos',
    emergency_contact_number: '09185550140', joined_on: '2025-03-01', package_id: 'monthly', ends_on: '2026-12-31',
    last_visit_on: '2026-12-24', visits_this_month: 14, visits_last_month: 11,
  },
  {
    id: 'rico-bautista', account_number: 'GYM-00415', full_name: 'Rico Bautista', contact_number: '09175550115',
    email: 'rico.bautista@email.com', birth_date: '1999-04-21', emergency_contact_name: 'Lena Bautista',
    emergency_contact_number: '09185550116', joined_on: '2026-07-27', package_id: 'monthly', ends_on: '2027-01-22',
    last_visit_on: '2026-12-25', visits_this_month: 11, visits_last_month: 13,
  },
  {
    id: 'tina-cruz', account_number: 'GYM-00388', full_name: 'Tina Cruz', contact_number: '09185550188',
    email: 'tina.cruz@email.com', birth_date: '1992-09-12', emergency_contact_name: 'Ben Cruz',
    emergency_contact_number: '09185550189', joined_on: '2026-08-15', package_id: 'annual', ends_on: '2027-08-14',
    last_visit_on: '2026-12-23', visits_this_month: 6, visits_last_month: 9,
  },
  {
    id: 'paolo-villanueva', account_number: 'GYM-00421', full_name: 'Paolo Villanueva', contact_number: '09205550121',
    email: 'paolo.villanueva@email.com', birth_date: '2001-02-08', emergency_contact_name: 'Grace Villanueva',
    emergency_contact_number: '09185550171', joined_on: '2026-12-25', package_id: 'weekly', ends_on: '2026-12-31',
    last_visit_on: '2026-12-26', visits_this_month: 2, visits_last_month: 0,
  },
  {
    id: 'liza-tan', account_number: 'GYM-00284', full_name: 'Liza Tan', contact_number: '09185550177',
    email: 'liza.tan@email.com', birth_date: '1990-12-03', emergency_contact_name: 'Henry Tan',
    emergency_contact_number: '09185550178', joined_on: '2025-10-01', package_id: 'monthly', ends_on: '2026-12-25',
    last_visit_on: '2026-12-22', visits_this_month: 8, visits_last_month: 7,
  },
];

const MARIA_ACTIVITY: MemberActivity = {
  visits_this_month: 14,
  visits_last_month: 11,
  coaching: { left: 6, total: 10, coach: 'Coach Paolo' },
  visits: [
    { id: 'visit-6', checked_in_at: '2026-12-24T10:12:00Z', checked_out_at: '2026-12-24T11:40:00Z', method: 'app', handled_by: null },
    { id: 'visit-5', checked_in_at: '2026-12-22T10:40:00Z', checked_out_at: '2026-12-22T12:05:00Z', method: 'form', handled_by: null },
    { id: 'visit-4', checked_in_at: '2026-12-20T23:05:00Z', checked_out_at: null, method: 'staff', handled_by: 'Bea Cruz' },
    { id: 'visit-3', checked_in_at: '2026-12-19T10:30:00Z', checked_out_at: '2026-12-19T11:55:00Z', method: 'app', handled_by: null },
    { id: 'visit-2', checked_in_at: '2026-12-17T10:18:00Z', checked_out_at: '2026-12-17T11:30:00Z', method: 'form', handled_by: null },
    { id: 'visit-1', checked_in_at: '2026-12-15T10:45:00Z', checked_out_at: '2026-12-15T12:10:00Z', method: 'app', handled_by: null },
  ],
  purchases: [
    { id: 'purchase-4', package_name: 'Monthly', starts_on: '2026-12-01', ends_on: '2026-12-31', sessions_left: null, amount: '1500.00', is_current: true },
    { id: 'purchase-3', package_name: 'Monthly', starts_on: '2026-11-01', ends_on: '2026-11-30', sessions_left: null, amount: '1500.00', is_current: false },
    { id: 'purchase-2', package_name: 'Monthly', starts_on: '2026-10-01', ends_on: '2026-10-31', sessions_left: null, amount: '1500.00', is_current: false },
    { id: 'purchase-1', package_name: 'Coaching, 10 sessions', starts_on: '2026-11-14', ends_on: null, sessions_left: 6, amount: '4000.00', is_current: true },
  ],
  payments: [
    { id: 'payment-5', paid_at: '2026-12-01T10:02:00Z', item: 'Monthly membership', method: 'cash', received_by: 'Bea Cruz', amount: '1500.00', cancelled_by: null, cancel_reason: null },
    { id: 'payment-4', paid_at: '2026-11-14T09:30:00Z', item: 'Coaching, 10 sessions', method: 'gcash', received_by: 'Marco Lim', amount: '4000.00', cancelled_by: null, cancel_reason: null },
    { id: 'payment-3', paid_at: '2026-10-31T23:10:00Z', item: 'Monthly membership', method: 'cash', received_by: 'Marco Lim', amount: '1500.00', cancelled_by: null, cancel_reason: null },
    { id: 'payment-2', paid_at: '2026-10-31T23:08:00Z', item: 'Monthly membership', method: 'cash', received_by: 'Marco Lim', amount: '1500.00', cancelled_by: 'Art Lisboa', cancel_reason: 'entered twice' },
    { id: 'payment-1', paid_at: '2026-10-01T10:20:00Z', item: 'Monthly membership', method: 'gcash', received_by: 'Bea Cruz', amount: '1500.00', cancelled_by: null, cancel_reason: null },
  ],
};

const getDaysLeft = (endsOn: string): number => (Date.parse(endsOn) - Date.parse(SAMPLE_TODAY)) / DAY_MS;

const getStatus = (daysLeft: number): MemberStatus => {
  if (daysLeft < 0) return 'expired';

  return daysLeft <= EXPIRING_DAYS ? 'expiring' : 'active';
};

const toMember = (seed: MemberSeed): Member => {
  const daysLeft = getDaysLeft(seed.ends_on);

  return {
    id: seed.id,
    account_number: seed.account_number,
    full_name: seed.full_name,
    contact_number: seed.contact_number,
    email: seed.email,
    birth_date: seed.birth_date,
    emergency_contact_name: seed.emergency_contact_name,
    emergency_contact_number: seed.emergency_contact_number,
    joined_on: seed.joined_on,
    package_id: seed.package_id,
    package_name: SAMPLE_PACKAGES[seed.package_id].name,
    ends_on: seed.ends_on,
    days_left: daysLeft,
    status: getStatus(daysLeft),
    last_visit_on: seed.last_visit_on,
  };
};

const toActivity = (seed: MemberSeed): MemberActivity => {
  const { name, length, price } = SAMPLE_PACKAGES[seed.package_id];
  const startsOn = addDays(seed.ends_on, 1 - length);
  const visitedOn = seed.last_visit_on;

  return {
    visits_this_month: seed.visits_this_month,
    visits_last_month: seed.visits_last_month,
    coaching: null,
    visits: visitedOn
      ? [
          {
            id: `${seed.id}-visit`,
            checked_in_at: `${visitedOn}T01:15:00Z`,
            checked_out_at: visitedOn === SAMPLE_TODAY ? null : `${visitedOn}T02:40:00Z`,
            method: 'app',
            handled_by: null,
          },
        ]
      : [],
    purchases: [
      {
        id: `${seed.id}-purchase`,
        package_name: name,
        starts_on: startsOn,
        ends_on: seed.ends_on,
        sessions_left: null,
        amount: price,
        is_current: getDaysLeft(seed.ends_on) >= 0,
      },
    ],
    payments: [
      {
        id: `${seed.id}-payment`,
        paid_at: `${startsOn}T01:10:00Z`,
        item: `${name} membership`,
        method: 'cash',
        received_by: 'Bea Cruz',
        amount: price,
        cancelled_by: null,
        cancel_reason: null,
      },
    ],
  };
};

const matchesQuery = (member: Member, query: string): boolean => {
  const text = query.toLowerCase();
  const digits = query.replace(/[\s-]/g, '');
  const isContactMatch = /^\d+$/.test(digits) && member.contact_number.includes(digits);

  return (
    isContactMatch ||
    member.full_name.toLowerCase().includes(text) ||
    member.account_number.toLowerCase().includes(text)
  );
};

export const memberData = {
  list: async ({ status, q, page }: MemberFilters): Promise<MemberList> => {
    const matches = SAMPLE_SEEDS.map(toMember).filter(
      (member) => (status === 'all' || member.status === status) && matchesQuery(member, q),
    );
    const lastPage = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
    const currentPage = Math.min(page, lastPage);
    const start = (currentPage - 1) * PAGE_SIZE;

    return {
      items: matches.slice(start, start + PAGE_SIZE),
      first: start + 1,
      total: q ? matches.length : SAMPLE_COUNTS[status],
      page: currentPage,
      has_next: currentPage < lastPage,
      counts: SAMPLE_COUNTS,
    };
  },
  get: async (id: string): Promise<Member | null> => {
    const seed = SAMPLE_SEEDS.find((candidate) => candidate.id === id);

    return seed ? toMember(seed) : null;
  },
  getActivity: async (id: string): Promise<MemberActivity | null> => {
    if (id === 'maria-santos') return MARIA_ACTIVITY;

    const seed = SAMPLE_SEEDS.find((candidate) => candidate.id === id);

    return seed ? toActivity(seed) : null;
  },
};
