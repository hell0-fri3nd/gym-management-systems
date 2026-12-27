import 'server-only';

import type {
  AdminDashboard,
  CoachDashboard,
  MemberDashboard,
  PeakHour,
  StaffDashboard,
} from '@/types/dashboard';

const HOUR_LEVELS = [
  { label: '8 AM', level: 30 },
  { label: '9 AM', level: 46 },
  { label: '10 AM', level: 38 },
  { label: '11 AM', level: 24 },
  { label: '12 PM', level: 18 },
  { label: '1 PM', level: 14 },
  { label: '2 PM', level: 22 },
  { label: '3 PM', level: 40 },
  { label: '4 PM', level: 62 },
  { label: '5 PM', level: 88 },
  { label: '6 PM', level: 100 },
  { label: '7 PM', level: 58 },
];

const createPeakHours = (highlighted: string[]): PeakHour[] =>
  HOUR_LEVELS.map((hour) => ({ ...hour, is_highlighted: highlighted.includes(hour.label) }));

const SAMPLE_ADMIN: AdminDashboard = {
  sales_total: '281550.00',
  sales_change_percent: 8,
  active_members: 248,
  active_members_change: 12,
  new_members: 31,
  renewed_on_time_percent: 82,
  cancelled_payments: 2,
  expiring_members: 6,
  expired_members: 3,
  package_sales: [
    { id: 'monthly', name: 'Monthly', price: '1500.00', sold: 142, total: '213000.00' },
    { id: 'annual', name: 'Annual', price: '9000.00', sold: 6, total: '54000.00' },
    { id: 'day-pass', name: 'Day pass', price: '150.00', sold: 97, total: '14550.00' },
  ],
  weekly_sales: [
    { start_date: '2026-12-01', end_date: '2026-12-07', total: '61200.00' },
    { start_date: '2026-12-08', end_date: '2026-12-14', total: '72450.00' },
    { start_date: '2026-12-15', end_date: '2026-12-21', total: '80100.00' },
    { start_date: '2026-12-22', end_date: '2026-12-26', total: '67800.00' },
  ],
  staff_accounts: [
    { id: 'bea-cruz', name: 'Bea Cruz', role_label: 'Staff', is_signed_in: true, last_seen_label: 'today' },
    { id: 'marco-lim', name: 'Marco Lim', role_label: 'Staff', is_signed_in: false, last_seen_label: 'yesterday' },
    { id: 'paolo-ramos', name: 'Paolo Ramos', role_label: 'Coach', is_signed_in: true, last_seen_label: 'today' },
    { id: 'trina-uy', name: 'Trina Uy', role_label: 'Coach', is_signed_in: false, last_seen_label: 'Dec 23' },
  ],
};

const SAMPLE_STAFF: StaffDashboard = {
  checked_in_today: 64,
  checked_in_recently: 18,
  active_members: 248,
  active_members_change: 12,
  expiring_members: 6,
  expired_members: 3,
  payments_total: '12450.00',
  memberships_total: '10500.00',
  memberships_sold: 7,
  walk_ins_total: '1950.00',
  walk_ins_sold: 13,
  renewals: [
    { member_id: 'carlo-dizon', name: 'Carlo Dizon', package_name: 'Monthly', contact_number: '09175550142', status: { tone: 'expired', label: 'Expired 6 days ago' } },
    { member_id: 'liza-tan', name: 'Liza Tan', package_name: 'Monthly', contact_number: '09185550177', status: { tone: 'expired', label: 'Expired yesterday' } },
    { member_id: 'jun-reyes', name: 'Jun Reyes', package_name: 'Monthly', contact_number: '09205550109', status: { tone: 'expiring', label: 'Expires in 2 days' } },
    { member_id: 'ana-garcia', name: 'Ana Garcia', package_name: 'Annual', contact_number: '09195550163', status: { tone: 'expiring', label: 'Expires in 4 days' } },
    { member_id: 'maria-santos', name: 'Maria Santos', package_name: 'Monthly', contact_number: '09175550188', status: { tone: 'expiring', label: 'Expires in 5 days' } },
  ],
  peak_hours_note: 'Usually busiest 6 to 8 PM on Saturdays.',
  peak_hours: createPeakHours(['5 PM', '6 PM']),
};

const SAMPLE_COACH: CoachDashboard = {
  sessions_today: 5,
  sessions_done: 2,
  next_session_time: '1:00 PM',
  next_session_detail: 'Ana Garcia, mobility',
  active_clients: 14,
  new_clients: 2,
  sessions_this_week: 22,
  sessions_change: 4,
  sessions: [
    { id: 'session-7', time_label: '7:00 AM', member_name: 'Maria Santos', focus: 'Strength', minutes: 60, status: 'done' },
    { id: 'session-9', time_label: '9:00 AM', member_name: 'Jun Reyes', focus: 'Strength', minutes: 60, status: 'done' },
    { id: 'session-13', time_label: '1:00 PM', member_name: 'Ana Garcia', focus: 'Mobility', minutes: 45, status: 'next' },
    { id: 'session-16', time_label: '4:00 PM', member_name: 'Carlo Dizon', focus: 'Conditioning', minutes: 60, status: 'membership_expired' },
    { id: 'session-18', time_label: '6:00 PM', member_name: 'Liza Tan', focus: 'Strength', minutes: 60, status: 'membership_expired' },
  ],
  clients: [
    { member_id: 'jun-reyes', name: 'Jun Reyes', last_session_label: 'today', sessions_left: 2, sessions_total: 10, is_running_low: true },
    { member_id: 'maria-santos', name: 'Maria Santos', last_session_label: 'today', sessions_left: 6, sessions_total: 10, is_running_low: false },
    { member_id: 'ana-garcia', name: 'Ana Garcia', last_session_label: 'Dec 22', sessions_left: 9, sessions_total: 10, is_running_low: false },
  ],
  free_times: [
    { time_label: '11:00 AM', minutes: 60 },
    { time_label: '3:00 PM', minutes: 60 },
  ],
};

const SAMPLE_MEMBER: MemberDashboard = {
  first_name: 'Maria',
  package_name: 'Monthly',
  days_left: 5,
  end_date: '2026-12-31',
  visits_this_month: 14,
  visits_change: 3,
  sessions_left: 6,
  sessions_total: 10,
  coach_name: 'Coach Paolo',
  recent_visits: [
    { date: '2026-12-24', time_label: '6:12 PM' },
    { date: '2026-12-22', time_label: '6:40 PM' },
    { date: '2026-12-21', time_label: '7:05 AM' },
    { date: '2026-12-19', time_label: '6:30 PM' },
  ],
  peak_hours_note: 'Quiet right now. Usually busiest 6 to 8 PM on Saturdays.',
  peak_hours: createPeakHours(['12 PM']),
  next_session: { date: '2026-12-28', time_label: '7:00 AM', focus: 'Strength', minutes: 60 },
};

export const dashboardData = {
  getAdmin: async (): Promise<AdminDashboard> => SAMPLE_ADMIN,
  getStaff: async (): Promise<StaffDashboard> => SAMPLE_STAFF,
  getCoach: async (): Promise<CoachDashboard> => SAMPLE_COACH,
  getMember: async (): Promise<MemberDashboard> => SAMPLE_MEMBER,
};
