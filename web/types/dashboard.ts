import { z } from 'zod';

import { ROLES } from '@/lib/navigation';

const dateTimeSchema = z.iso.datetime({ offset: true });

export const membershipStateSchema = z.enum(['active', 'expiring', 'expired']);

export const takingsSchema = z.object({ count: z.number().int(), total: z.string() });

export const salesBreakdownSchema = z.object({
  total: z.string(),
  memberships: takingsSchema,
  day_passes: takingsSchema,
  coaching: takingsSchema,
  cancelled: takingsSchema,
});

export const gymStatusSchema = z.object({
  is_open: z.boolean(),
  busyness: z.enum(['quiet', 'moderate', 'busy']).nullable(),
  peak_hours: z.array(
    z.object({
      weekday: z.number().int().min(1).max(7),
      busiest_hour: z.number().int().nullable(),
      hours: z.array(z.object({ hour: z.number().int(), level: z.number() })),
    }),
  ),
});

const memberCountsSchema = z.object({
  running_members: z.number().int(),
  running_members_change: z.number().int(),
  expiring_members: z.number().int(),
  expired_members: z.number().int(),
});

export const adminDashboardSchema = memberCountsSchema.extend({
  starts_on: z.iso.date(),
  ends_on: z.iso.date(),
  sales_total: z.string(),
  sales_change_percent: z.number().int().nullable(),
  cancelled_payments: takingsSchema,
  new_members: z.number().int(),
  renewed_on_time_percent: z.number().int().nullable(),
  package_sales: z.array(
    z.object({
      package_id: z.uuid(),
      name: z.string(),
      price: z.string().nullable(),
      sold: z.number().int(),
      total: z.string(),
    }),
  ),
  weekly_sales: z.array(z.object({ starts_on: z.iso.date(), ends_on: z.iso.date(), total: z.string() })),
  staff_accounts: z.array(
    z.object({
      id: z.uuid(),
      name: z.string(),
      roles: z.array(z.enum(ROLES)),
      last_seen_at: dateTimeSchema.nullable(),
    }),
  ),
});

export const staffDashboardSchema = memberCountsSchema.extend({
  today: z.iso.date(),
  checked_in_today: z.number().int(),
  checked_in_recently: z.number().int(),
  sales: salesBreakdownSchema,
  renewals: z.array(
    z.object({
      member_id: z.uuid(),
      name: z.string(),
      contact_number: z.string().nullable(),
      package_name: z.string(),
      ends_on: z.iso.date(),
      state: membershipStateSchema,
    }),
  ),
  gym_status: gymStatusSchema,
});

const coachSessionSchema = z.object({
  id: z.uuid(),
  member_name: z.string().nullable(),
  starts_at: dateTimeSchema,
  ends_at: dateTimeSchema,
  type: z.string(),
  status: z.enum(['scheduled', 'done', 'missed']),
  membership_state: membershipStateSchema.nullable(),
});

export const coachDashboardSchema = z.object({
  today: z.iso.date(),
  schedule: z.object({
    sessions_today: z.number().int(),
    sessions_done_today: z.number().int(),
    sessions_this_week: z.number().int(),
    sessions_last_week: z.number().int(),
    next_session: coachSessionSchema.nullable(),
    today: z.array(coachSessionSchema),
  }),
  active_clients: z.number().int(),
  new_clients: z.number().int(),
  clients: z.array(
    z.object({
      member_id: z.uuid(),
      name: z.string(),
      sessions_left: z.number().int(),
      session_count: z.number().int(),
      last_session_at: dateTimeSchema.nullable(),
    }),
  ),
  free_times: z.array(z.object({ starts_at: dateTimeSchema, ends_at: dateTimeSchema })),
});

export const memberDashboardSchema = z.object({
  today: z.iso.date(),
  membership: z
    .object({
      package_name: z.string(),
      starts_on: z.iso.date(),
      ends_on: z.iso.date(),
      state: membershipStateSchema,
    })
    .nullable(),
  visits_this_month: z.number().int(),
  visits_last_month: z.number().int(),
  recent_visits: z.array(dateTimeSchema),
  coaching_packs: z.array(
    z.object({
      id: z.uuid(),
      coach_name: z.string().nullable(),
      sessions_left: z.number().int(),
      session_count: z.number().int(),
    }),
  ),
  next_session: z
    .object({
      id: z.uuid(),
      coach_name: z.string().nullable(),
      starts_at: dateTimeSchema,
      ends_at: dateTimeSchema,
      type: z.string(),
    })
    .nullable(),
  gym_status: gymStatusSchema,
});

export type PeakHour = {
  label: string;
  level: number;
  is_highlighted: boolean;
};

export type MembershipState = z.infer<typeof membershipStateSchema>;
export type GymStatus = z.infer<typeof gymStatusSchema>;
export type AdminDashboard = z.infer<typeof adminDashboardSchema>;
export type StaffDashboard = z.infer<typeof staffDashboardSchema>;
export type CoachDashboard = z.infer<typeof coachDashboardSchema>;
export type MemberDashboard = z.infer<typeof memberDashboardSchema>;
