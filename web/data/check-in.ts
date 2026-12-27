import 'server-only';

import type { CheckInMember, CheckInOverview } from '@/types/check-in';

const ANA_GARCIA: CheckInMember = {
  id: 'ana-garcia',
  name: 'Ana Garcia',
  account_number: 'GYM-00388',
  contact_number: '09175550388',
  package_name: 'Annual',
  end_date: '2027-08-14',
  last_check_in_at: null,
};

const CARLO_DIZON: CheckInMember = {
  id: 'carlo-dizon',
  name: 'Carlo Dizon',
  account_number: 'GYM-00217',
  contact_number: '09175550217',
  package_name: 'Monthly',
  end_date: '2026-12-20',
  last_check_in_at: null,
};

const SAMPLE_OVERVIEW: CheckInOverview = {
  checked_in_count: 64,
  day_pass_price: '150.00',
  members: [
    ANA_GARCIA,
    {
      id: 'anabelle-cruz',
      name: 'Anabelle Cruz',
      account_number: 'GYM-00152',
      contact_number: '09175550152',
      package_name: 'Monthly',
      end_date: '2026-12-29',
      last_check_in_at: null,
    },
    {
      id: 'ana-lim',
      name: 'Ana Lim',
      account_number: 'GYM-00090',
      contact_number: '09175550090',
      package_name: 'Monthly',
      end_date: '2026-11-30',
      last_check_in_at: null,
    },
    CARLO_DIZON,
    {
      id: 'jun-reyes',
      name: 'Jun Reyes',
      account_number: 'GYM-00301',
      contact_number: '09175550301',
      package_name: 'Monthly',
      end_date: '2026-12-28',
      last_check_in_at: null,
    },
    {
      id: 'liza-tan',
      name: 'Liza Tan',
      account_number: 'GYM-00275',
      contact_number: '09175550275',
      package_name: 'Monthly',
      end_date: '2027-01-04',
      last_check_in_at: '2026-12-26T10:38:00Z',
    },
    {
      id: 'maria-santos',
      name: 'Maria Santos',
      account_number: 'GYM-00412',
      contact_number: '09175550412',
      package_name: 'Monthly',
      end_date: '2026-12-31',
      last_check_in_at: '2026-12-26T10:31:00Z',
    },
  ],
  waiting: [
    {
      id: 'waiting-juan-dela-cruz',
      kind: 'guest_in',
      name: 'Juan dela Cruz',
      contact_number: '09175550145',
      requested_at: '2026-12-26T10:50:00Z',
    },
    {
      id: 'waiting-kim-santiago',
      kind: 'guest_out',
      name: 'Kim Santiago',
      contact_number: '09185550731',
      requested_at: '2026-12-26T10:48:00Z',
      walk_in_id: 'walk-in-kim-santiago',
      day_pass_paid_at: '2026-12-26T09:40:00Z',
    },
    {
      id: 'waiting-mark-reyes',
      kind: 'name_mismatch',
      name: 'Mark Reyes',
      contact_number: '09175550388',
      requested_at: '2026-12-26T10:47:00Z',
      member: ANA_GARCIA,
    },
    {
      id: 'waiting-carlo-dizon',
      kind: 'expired_member',
      name: 'Carlo Dizon',
      contact_number: '09175550217',
      requested_at: '2026-12-26T10:40:00Z',
      member: CARLO_DIZON,
    },
  ],
  done: [
    {
      id: 'done-nina-castro',
      name: 'Nina Castro',
      person: 'member',
      direction: 'out',
      occurred_at: '2026-12-26T10:52:00Z',
      source: 'app',
      handled_by: null,
      checked_in_at: '2026-12-26T09:32:00Z',
      membership_end_date: '2027-01-18',
    },
    {
      id: 'done-ana-garcia',
      name: 'Ana Garcia',
      person: 'member',
      direction: 'in',
      occurred_at: '2026-12-26T10:49:00Z',
      source: 'app',
      handled_by: null,
      checked_in_at: '2026-12-26T10:49:00Z',
      membership_end_date: '2027-08-14',
    },
    {
      id: 'done-liza-tan',
      name: 'Liza Tan',
      person: 'member',
      direction: 'in',
      occurred_at: '2026-12-26T10:38:00Z',
      source: 'form',
      handled_by: null,
      checked_in_at: '2026-12-26T10:38:00Z',
      membership_end_date: '2027-01-04',
    },
  ],
  walk_ins: [
    {
      id: 'walk-in-kim-santiago',
      name: 'Kim Santiago',
      contact_number: '09185550731',
      checked_in_at: '2026-12-26T09:40:00Z',
      checked_out_at: null,
    },
    {
      id: 'walk-in-rafael-ong',
      name: 'Rafael Ong',
      contact_number: '09275550410',
      checked_in_at: '2026-12-26T09:15:00Z',
      checked_out_at: null,
    },
    {
      id: 'walk-in-mark-uy',
      name: 'Mark Uy',
      contact_number: '09195550256',
      checked_in_at: '2026-12-26T07:10:00Z',
      checked_out_at: '2026-12-26T08:45:00Z',
    },
    {
      id: 'walk-in-joy-ramos',
      name: 'Joy Ramos',
      contact_number: '09174440388',
      checked_in_at: '2026-12-26T01:05:00Z',
      checked_out_at: '2026-12-26T02:30:00Z',
    },
  ],
  known_guests: [
    { contact_number: '09175550145', name: 'Juan dela Cruz' },
    { contact_number: '09195550256', name: 'Mark Uy' },
  ],
};

export const checkInData = {
  getOverview: async (): Promise<CheckInOverview> => SAMPLE_OVERVIEW,
};
