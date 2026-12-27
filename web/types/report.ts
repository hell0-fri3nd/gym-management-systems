import { z } from 'zod';

import { SAMPLE_TODAY } from '@/lib/format';
import { membershipStatusSchema } from '@/types/dashboard';

export const reportFiltersSchema = z.object({
  tab: z.enum(['sales', 'attendance', 'shifts']).catch('sales'),
  period: z.enum(['day', 'month']).catch('month'),
  date: z.iso.date().catch(SAMPLE_TODAY),
});

export const salesDaySchema = z.object({
  date: z.iso.date(),
  memberships: z.string(),
  walk_ins: z.string(),
  cancelled: z.string(),
  total: z.string(),
});

export const salesMonthSchema = z.object({
  total: z.string(),
  change_percent: z.number(),
  memberships_total: z.string(),
  memberships_sold: z.number().int(),
  walk_ins_total: z.string(),
  walk_ins_sold: z.number().int(),
  cancelled_count: z.number().int(),
  cancelled_total: z.string(),
  daily_totals: z.array(z.object({ date: z.iso.date(), total: z.string() })),
  days: z.array(salesDaySchema),
});

export const attendanceMonthSchema = z.object({
  check_ins: z.number().int(),
  check_ins_per_day: z.number().int(),
  members_who_came: z.number().int(),
  active_members: z.number().int(),
  walk_ins: z.number().int(),
  busiest_day: z.string(),
  busiest_hour: z.string(),
  busiest_check_ins: z.number().int(),
  hours: z.array(z.string()),
  weekdays: z.array(z.object({ label: z.string(), averages: z.array(z.number().int()) })),
  inactive_members: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      last_visit: z.iso.date(),
      days_since_visit: z.number().int(),
      status: membershipStatusSchema,
    }),
  ),
});

export const shiftSummarySchema = z.object({
  id: z.string(),
  date: z.iso.date(),
  staff_name: z.string(),
  hours_label: z.string(),
  cash_expected: z.string(),
  cash_counted: z.string(),
  difference: z.string(),
  note: z.string().nullable(),
});

export const reportSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('sales-month'), sales: salesMonthSchema }),
  z.object({ kind: z.literal('sales-day'), day: salesDaySchema }),
  z.object({ kind: z.literal('attendance'), attendance: attendanceMonthSchema }),
  z.object({ kind: z.literal('shifts'), shifts: z.array(shiftSummarySchema) }),
  z.object({ kind: z.literal('empty') }),
]);

export type ReportFilters = z.infer<typeof reportFiltersSchema>;
export type SalesDay = z.infer<typeof salesDaySchema>;
export type SalesMonth = z.infer<typeof salesMonthSchema>;
export type AttendanceMonth = z.infer<typeof attendanceMonthSchema>;
export type ShiftSummary = z.infer<typeof shiftSummarySchema>;
export type Report = z.infer<typeof reportSchema>;
