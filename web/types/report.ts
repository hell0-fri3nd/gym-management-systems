import { z } from 'zod';

import { membershipStateSchema, salesBreakdownSchema } from '@/types/dashboard';

const FIRST_REPORT_DAY = '2000-01-01';

const busyHourSchema = z.object({
  weekday: z.number().int().min(1).max(7),
  hour: z.number().int().min(0).max(23),
  average_check_ins: z.number(),
});

export const reportTabSchema = z.enum(['sales', 'attendance']);

export const reportPeriodSchema = z.enum(['day', 'month']);

export const createReportFiltersSchema = (today: string) =>
  z.object({
    tab: reportTabSchema.catch('sales'),
    period: reportPeriodSchema.catch('month'),
    date: z.iso
      .date()
      .refine((date) => date >= FIRST_REPORT_DAY && date <= today)
      .catch(today),
  });

export const salesReportSchema = z.object({
  period: reportPeriodSchema,
  starts_on: z.iso.date(),
  ends_on: z.iso.date(),
  summary: salesBreakdownSchema,
  change_percent: z.number().int().nullable(),
  days: z.array(salesBreakdownSchema.extend({ day: z.iso.date() })),
  staff: z.array(
    z.object({ user_id: z.uuid(), name: z.string().nullable(), count: z.number().int(), total: z.string() }),
  ),
});

export const attendanceReportSchema = z.object({
  period: reportPeriodSchema,
  starts_on: z.iso.date(),
  ends_on: z.iso.date(),
  check_ins: z.number().int(),
  check_ins_per_day: z.number(),
  walk_ins: z.number().int(),
  members_who_came: z.number().int(),
  active_members: z.number().int(),
  busy_hours: z.array(busyHourSchema),
  busiest: busyHourSchema.nullable(),
  inactive_members: z.array(
    z.object({
      member_id: z.uuid(),
      name: z.string(),
      last_visit_on: z.iso.date().nullable(),
      membership_ends_on: z.iso.date(),
      membership_state: membershipStateSchema,
    }),
  ),
});

export type ReportFilters = z.infer<ReturnType<typeof createReportFiltersSchema>>;
export type SalesReport = z.infer<typeof salesReportSchema>;
export type AttendanceReport = z.infer<typeof attendanceReportSchema>;
export type BusyHour = z.infer<typeof busyHourSchema>;
