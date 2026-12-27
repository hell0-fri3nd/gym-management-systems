import 'server-only';

import { addDays } from '@/lib/format';
import type { AttendanceMonth, Report, ReportFilters, SalesMonth, ShiftSummary } from '@/types/report';

const SAMPLE_MONTH = '2026-12';

const DAILY_TOTALS = [
  '7550.00', '8800.00', '11200.00', '7000.00', '9650.00', '12250.00', '12750.00',
  '8400.00', '8200.00', '9650.00', '10750.00', '9400.00', '11450.00', '13650.00',
  '9200.00', '10250.00', '11800.00', '10750.00', '13300.00', '15100.00', '12100.00',
  '6100.00', '13300.00', '11800.00', '14700.00', '12450.00',
];

const SAMPLE_SALES: SalesMonth = {
  total: '281550.00',
  change_percent: 8,
  memberships_total: '267000.00',
  memberships_sold: 154,
  walk_ins_total: '14550.00',
  walk_ins_sold: 97,
  cancelled_count: 2,
  cancelled_total: '3000.00',
  daily_totals: DAILY_TOTALS.map((total, index) => ({ date: addDays(`${SAMPLE_MONTH}-01`, index), total })),
  days: [
    { date: '2026-12-26', memberships: '10500.00', walk_ins: '1950.00', cancelled: '1500.00', total: '12450.00' },
    { date: '2026-12-25', memberships: '13500.00', walk_ins: '1200.00', cancelled: '0.00', total: '14700.00' },
    { date: '2026-12-24', memberships: '10500.00', walk_ins: '1300.00', cancelled: '0.00', total: '11800.00' },
    { date: '2026-12-23', memberships: '12000.00', walk_ins: '1300.00', cancelled: '0.00', total: '13300.00' },
    { date: '2026-12-22', memberships: '4500.00', walk_ins: '1600.00', cancelled: '1500.00', total: '6100.00' },
  ],
};

const SAMPLE_ATTENDANCE: AttendanceMonth = {
  check_ins: 1684,
  check_ins_per_day: 65,
  members_who_came: 211,
  active_members: 248,
  walk_ins: 97,
  busiest_day: 'Sat',
  busiest_hour: '6 PM',
  busiest_check_ins: 32,
  hours: ['8 AM', '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM'],
  weekdays: [
    { label: 'Mon', averages: [17, 13, 9, 7, 9, 7, 5, 7, 11, 20, 29, 22] },
    { label: 'Tue', averages: [17, 13, 9, 7, 9, 7, 5, 7, 11, 20, 27, 20] },
    { label: 'Wed', averages: [15, 11, 7, 7, 7, 7, 5, 7, 9, 17, 27, 20] },
    { label: 'Thu', averages: [17, 13, 9, 7, 9, 7, 5, 7, 11, 20, 27, 20] },
    { label: 'Fri', averages: [15, 11, 7, 5, 7, 5, 5, 5, 9, 15, 24, 17] },
    { label: 'Sat', averages: [24, 17, 11, 9, 11, 9, 5, 9, 13, 24, 32, 27] },
    { label: 'Sun', averages: [9, 7, 5, 3, 5, 3, 3, 3, 7, 11, 15, 13] },
  ],
  inactive_members: [
    { id: 'jun-reyes', name: 'Jun Reyes', last_visit: '2026-12-02', days_since_visit: 24, status: { tone: 'expiring', label: 'Expires in 2 days' } },
    { id: 'liza-tan', name: 'Liza Tan', last_visit: '2026-11-28', days_since_visit: 28, status: { tone: 'expired', label: 'Expired yesterday' } },
    { id: 'noel-bautista', name: 'Noel Bautista', last_visit: '2026-11-30', days_since_visit: 26, status: { tone: 'active', label: 'Active until Mar 2027' } },
  ],
};

const SAMPLE_SHIFTS: ShiftSummary[] = [
  { id: 'shift-26', date: '2026-12-26', staff_name: 'Bea Cruz', hours_label: '7 AM to 7 PM', cash_expected: '8850.00', cash_counted: '8800.00', difference: '-50.00', note: 'Gave too much change to a walk-in around 5 PM.' },
  { id: 'shift-25', date: '2026-12-25', staff_name: 'Marco Lim', hours_label: '7 AM to 7 PM', cash_expected: '9900.00', cash_counted: '9900.00', difference: '0.00', note: null },
  { id: 'shift-24', date: '2026-12-24', staff_name: 'Bea Cruz', hours_label: '7 AM to 7 PM', cash_expected: '7300.00', cash_counted: '7320.00', difference: '20.00', note: 'Found ₱20 under the drawer.' },
  { id: 'shift-23', date: '2026-12-23', staff_name: 'Marco Lim', hours_label: '7 AM to 7 PM', cash_expected: '8600.00', cash_counted: '8600.00', difference: '0.00', note: null },
  { id: 'shift-22', date: '2026-12-22', staff_name: 'Bea Cruz', hours_label: '7 AM to 7 PM', cash_expected: '3900.00', cash_counted: '3900.00', difference: '0.00', note: null },
];

const getSales = ({ period, date }: ReportFilters): Report => {
  if (period === 'month') {
    return date.startsWith(SAMPLE_MONTH) ? { kind: 'sales-month', sales: SAMPLE_SALES } : { kind: 'empty' };
  }

  const day = SAMPLE_SALES.days.find((item) => item.date === date);

  return day ? { kind: 'sales-day', day } : { kind: 'empty' };
};

const getAttendance = ({ period, date }: ReportFilters): Report => {
  if (period === 'day' || !date.startsWith(SAMPLE_MONTH)) return { kind: 'empty' };

  return { kind: 'attendance', attendance: SAMPLE_ATTENDANCE };
};

const getShifts = ({ period, date }: ReportFilters): Report => {
  const prefix = period === 'day' ? date : date.slice(0, 7);
  const shifts = SAMPLE_SHIFTS.filter((shift) => shift.date.startsWith(prefix));

  return shifts.length > 0 ? { kind: 'shifts', shifts } : { kind: 'empty' };
};

const READERS = {
  sales: getSales,
  attendance: getAttendance,
  shifts: getShifts,
} as const satisfies Record<ReportFilters['tab'], (filters: ReportFilters) => Report>;

export const reportData = {
  get: async (filters: ReportFilters): Promise<Report> => READERS[filters.tab](filters),
};
