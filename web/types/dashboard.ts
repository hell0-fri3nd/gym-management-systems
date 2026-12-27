import { z } from 'zod';

export const membershipStatusSchema = z.object({
  tone: z.enum(['active', 'expiring', 'expired']),
  label: z.string(),
});

export const peakHourSchema = z.object({
  label: z.string(),
  level: z.number().min(0).max(100),
  is_highlighted: z.boolean(),
});

export const adminDashboardSchema = z.object({
  sales_total: z.string(),
  sales_change_percent: z.number(),
  active_members: z.number().int(),
  active_members_change: z.number().int(),
  new_members: z.number().int(),
  renewed_on_time_percent: z.number(),
  cancelled_payments: z.number().int(),
  expiring_members: z.number().int(),
  expired_members: z.number().int(),
  package_sales: z.array(
    z.object({ id: z.string(), name: z.string(), price: z.string(), sold: z.number().int(), total: z.string() }),
  ),
  weekly_sales: z.array(z.object({ start_date: z.iso.date(), end_date: z.iso.date(), total: z.string() })),
  staff_accounts: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      role_label: z.string(),
      is_signed_in: z.boolean(),
      last_seen_label: z.string(),
    }),
  ),
});

export const renewalSchema = z.object({
  member_id: z.string(),
  name: z.string(),
  package_name: z.string(),
  contact_number: z.string(),
  status: membershipStatusSchema,
});

export const staffDashboardSchema = z.object({
  checked_in_today: z.number().int(),
  checked_in_recently: z.number().int(),
  active_members: z.number().int(),
  active_members_change: z.number().int(),
  expiring_members: z.number().int(),
  expired_members: z.number().int(),
  payments_total: z.string(),
  memberships_total: z.string(),
  memberships_sold: z.number().int(),
  walk_ins_total: z.string(),
  walk_ins_sold: z.number().int(),
  renewals: z.array(renewalSchema),
  peak_hours_note: z.string(),
  peak_hours: z.array(peakHourSchema),
});

export const coachSessionSchema = z.object({
  id: z.string(),
  time_label: z.string(),
  member_name: z.string(),
  focus: z.string(),
  minutes: z.number().int(),
  status: z.enum(['done', 'next', 'membership_expired']),
});

export const coachDashboardSchema = z.object({
  sessions_today: z.number().int(),
  sessions_done: z.number().int(),
  next_session_time: z.string(),
  next_session_detail: z.string(),
  active_clients: z.number().int(),
  new_clients: z.number().int(),
  sessions_this_week: z.number().int(),
  sessions_change: z.number().int(),
  sessions: z.array(coachSessionSchema),
  clients: z.array(
    z.object({
      member_id: z.string(),
      name: z.string(),
      last_session_label: z.string(),
      sessions_left: z.number().int(),
      sessions_total: z.number().int(),
      is_running_low: z.boolean(),
    }),
  ),
  free_times: z.array(z.object({ time_label: z.string(), minutes: z.number().int() })),
});

export const memberDashboardSchema = z.object({
  first_name: z.string(),
  package_name: z.string(),
  days_left: z.number().int(),
  end_date: z.iso.date(),
  visits_this_month: z.number().int(),
  visits_change: z.number().int(),
  sessions_left: z.number().int(),
  sessions_total: z.number().int(),
  coach_name: z.string(),
  recent_visits: z.array(z.object({ date: z.iso.date(), time_label: z.string() })),
  peak_hours_note: z.string(),
  peak_hours: z.array(peakHourSchema),
  next_session: z.object({
    date: z.iso.date(),
    time_label: z.string(),
    focus: z.string(),
    minutes: z.number().int(),
  }),
});

export type PeakHour = z.infer<typeof peakHourSchema>;
export type AdminDashboard = z.infer<typeof adminDashboardSchema>;
export type StaffDashboard = z.infer<typeof staffDashboardSchema>;
export type CoachSession = z.infer<typeof coachSessionSchema>;
export type CoachDashboard = z.infer<typeof coachDashboardSchema>;
export type MemberDashboard = z.infer<typeof memberDashboardSchema>;
