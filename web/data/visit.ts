import 'server-only';

import { SAMPLE_TODAY } from '@/lib/format';
import type {
  AttendSample,
  GymBusyness,
  PeakDay,
  ScanResult,
  Visit,
  VisitMethod,
  VisitMonth,
  VisitSummary,
  Weekday,
} from '@/types/visit';

const FIRST_PEAK_HOUR = 8;

const toDateTime = (date: string, time: string): string => `${date}T${time}:00+08:00`;

const createVisit = (
  date: string,
  method: VisitMethod,
  start: string,
  end: string | null,
  minutes: number | null,
): Visit => ({
  id: `visit-${date}`,
  date,
  checked_in_at: toDateTime(date, start),
  checked_out_at: end ? toDateTime(date, end) : null,
  minutes,
  method,
});

const createPeakDay = (
  weekday: Weekday,
  levels: number[],
  busiestHour: number,
  quietestFrom: number,
  quietestTo: number,
): PeakDay => ({
  weekday,
  hours: levels.map((level, index) => ({ hour: FIRST_PEAK_HOUR + index, level })),
  busiest_hour: busiestHour,
  quietest_from: quietestFrom,
  quietest_to: quietestTo,
});

const SAMPLE_MONTHS: VisitMonth[] = [
  {
    month: '2026-12-01',
    total: 14,
    visits: [
      createVisit('2026-12-24', 'app', '18:12', '19:40', 88),
      createVisit('2026-12-22', 'qr_form', '18:40', '20:05', 85),
      createVisit('2026-12-21', 'staff', '07:05', null, null),
      createVisit('2026-12-19', 'app', '18:30', '19:55', 85),
      createVisit('2026-12-17', 'qr_form', '18:18', '19:30', 72),
      createVisit('2026-12-15', 'app', '18:45', '20:10', 85),
    ],
  },
  {
    month: '2026-11-01',
    total: 11,
    visits: [
      createVisit('2026-11-28', 'app', '18:20', '19:35', 75),
      createVisit('2026-11-26', 'qr_form', '18:35', '19:50', 75),
      createVisit('2026-11-24', 'app', '18:50', '20:00', 70),
    ],
  },
];

const SAMPLE_SUMMARY: VisitSummary = {
  month: '2026-12-01',
  month_count: 14,
  previous_month: '2026-11-01',
  previous_month_count: 11,
  year_count: 139,
  weekly_average: 3,
  longest_streak_weeks: 5,
};

const SAMPLE_PEAK_DAYS: Record<Weekday, PeakDay> = {
  mon: createPeakDay('mon', [52, 40, 30, 28, 34, 22, 18, 26, 48, 80, 100, 88], 18, 13, 15),
  tue: createPeakDay('tue', [48, 38, 28, 26, 32, 24, 17, 24, 44, 76, 100, 84], 18, 13, 15),
  wed: createPeakDay('wed', [50, 42, 30, 24, 30, 26, 20, 28, 46, 82, 94, 100], 19, 13, 15),
  thu: createPeakDay('thu', [46, 36, 26, 20, 28, 30, 24, 28, 42, 74, 100, 86], 18, 10, 12),
  fri: createPeakDay('fri', [54, 44, 32, 28, 30, 22, 20, 34, 56, 100, 90, 62], 17, 13, 15),
  sat: createPeakDay('sat', [69, 62, 38, 31, 31, 25, 19, 25, 38, 62, 100, 75], 18, 13, 15),
  sun: createPeakDay('sun', [78, 100, 84, 62, 44, 32, 26, 28, 36, 44, 40, 24], 9, 14, 16),
};

const SAMPLE_SCAN_RESULTS: ScanResult[] = [
  {
    outcome: 'checked_in',
    date: SAMPLE_TODAY,
    checked_in_at: toDateTime(SAMPLE_TODAY, '18:42'),
    membership_name: 'Monthly',
    membership_ends_on: '2026-12-31',
    days_left: 5,
    visits_this_month: 15,
  },
  {
    outcome: 'checked_out',
    checked_out_at: toDateTime(SAMPLE_TODAY, '20:05'),
    minutes: 83,
    visits_this_month: 15,
  },
  { outcome: 'membership_ended', ended_on: '2026-12-20', day_pass_price: '150.00' },
];

const SAMPLE_ATTEND: AttendSample = {
  date: SAMPLE_TODAY,
  full_name: 'Juan dela Cruz',
  desk_contact_number: '09175550199',
  day_pass_price: '150.00',
  desk_check_in_sent_at: toDateTime(SAMPLE_TODAY, '18:50'),
  checked_in_at: toDateTime(SAMPLE_TODAY, '18:51'),
  desk_check_out_sent_at: toDateTime(SAMPLE_TODAY, '20:05'),
  checked_out_at: toDateTime(SAMPLE_TODAY, '20:06'),
  minutes: 75,
};

export const visitData = {
  listMonths: async (): Promise<VisitMonth[]> => SAMPLE_MONTHS,
  getSummary: async (): Promise<VisitSummary> => SAMPLE_SUMMARY,
  getPeakDay: async (weekday: Weekday): Promise<PeakDay> => SAMPLE_PEAK_DAYS[weekday],
  getBusyness: async (): Promise<GymBusyness> => 'quiet',
  listScanResults: async (): Promise<ScanResult[]> => SAMPLE_SCAN_RESULTS,
  getAttendSample: async (): Promise<AttendSample> => SAMPLE_ATTEND,
  getScreenTime: async (): Promise<string> => toDateTime(SAMPLE_TODAY, '18:42'),
};
