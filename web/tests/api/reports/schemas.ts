import { z } from 'zod';

const countSchema = z.number().int().min(0);
const moneySchema = z.string().regex(/^\d+\.\d{2}$/);
const weekdaySchema = z.number().int().min(1).max(7);
const hourSchema = z.number().int().min(0).max(23);
const clockSchema = z.string().regex(/^\d{2}:\d{2}:\d{2}$/);
const momentSchema = z.iso.datetime();
const daySchema = z.iso.date();
const stateSchema = z.enum(['active', 'expiring', 'expired']);

const takingsSchema = z.strictObject({ count: countSchema, total: moneySchema });

const breakdownFields = {
  total: moneySchema,
  memberships: takingsSchema,
  day_passes: takingsSchema,
  coaching: takingsSchema,
  cancelled: takingsSchema,
};

const breakdownSchema = z.strictObject(breakdownFields);

const periodFields = {
  period: z.enum(['day', 'month']),
  starts_on: daySchema,
  ends_on: daySchema,
};

const memberCountFields = {
  running_members: countSchema,
  running_members_change: z.number().int(),
  active_members: countSchema,
  expiring_members: countSchema,
  expired_members: countSchema,
};

const busyHourSchema = z.strictObject({
  weekday: weekdaySchema,
  hour: hourSchema,
  average_check_ins: z.number().positive(),
});

const hourLevelSchema = z.strictObject({ hour: hourSchema, level: z.number().int().min(0).max(10) });

const gymStatusSchema = z.strictObject({
  is_open: z.boolean(),
  opening_time: clockSchema.nullable(),
  closing_time: clockSchema.nullable(),
  busyness: z.enum(['quiet', 'moderate', 'busy']).nullable(),
  peak_hours: z
    .array(
      z.strictObject({
        weekday: weekdaySchema,
        busiest_hour: hourSchema.nullable(),
        quietest_hour: hourSchema.nullable(),
        hours: z.array(hourLevelSchema),
      }),
    )
    .length(7),
  last_24_hours: z.array(hourLevelSchema).length(24),
});

const coachSessionSchema = z.strictObject({
  id: z.uuid(),
  member_id: z.uuid(),
  member_name: z.string().nullable(),
  starts_at: momentSchema,
  ends_at: momentSchema,
  type: z.string(),
  status: z.enum(['scheduled', 'done', 'missed']),
  membership_state: stateSchema.nullable(),
});

export const adminDashboardSchema = z.strictObject({
  view: z.literal('admin'),
  starts_on: daySchema,
  ends_on: daySchema,
  currency: z.literal('PHP'),
  sales_total: moneySchema,
  sales_change_percent: z.number().int().nullable(),
  cancelled_payments: takingsSchema,
  ...memberCountFields,
  new_members: countSchema,
  renewed_on_time_percent: z.number().int().min(0).max(100).nullable(),
  package_sales: z.array(
    z.strictObject({
      package_id: z.uuid(),
      name: z.string(),
      price: moneySchema.nullable(),
      sold: countSchema,
      total: moneySchema,
    }),
  ),
  weekly_sales: z.array(z.strictObject({ starts_on: daySchema, ends_on: daySchema, total: moneySchema })),
  staff_accounts: z.array(
    z.strictObject({
      id: z.uuid(),
      name: z.string(),
      roles: z.array(z.enum(['admin', 'staff', 'coach', 'member'])),
      last_seen_at: momentSchema.nullable(),
    }),
  ),
});

export const staffDashboardSchema = z.strictObject({
  view: z.literal('staff'),
  today: daySchema,
  currency: z.literal('PHP'),
  checked_in_today: countSchema,
  checked_in_recently: countSchema,
  ...memberCountFields,
  sales: breakdownSchema,
  renewals: z
    .array(
      z.strictObject({
        member_id: z.uuid(),
        name: z.string(),
        contact_number: z.string(),
        package_name: z.string(),
        ends_on: daySchema,
        state: z.enum(['expiring', 'expired']),
      }),
    )
    .max(5),
  gym_status: gymStatusSchema,
});

export const coachDashboardSchema = z.strictObject({
  view: z.literal('coach'),
  today: daySchema,
  schedule: z.strictObject({
    sessions_today: countSchema,
    sessions_done_today: countSchema,
    sessions_this_week: countSchema,
    sessions_last_week: countSchema,
    next_session: coachSessionSchema.nullable(),
    today: z.array(coachSessionSchema),
  }),
  active_clients: countSchema,
  new_clients: countSchema,
  clients: z.array(
    z.strictObject({
      member_id: z.uuid(),
      name: z.string(),
      membership_state: stateSchema.nullable(),
      sessions_left: z.number().int().positive(),
      session_count: z.number().int().positive(),
      last_session_at: momentSchema.nullable(),
    }),
  ),
  free_times: z.array(z.strictObject({ starts_at: momentSchema, ends_at: momentSchema })),
});

export const memberDashboardSchema = z.strictObject({
  view: z.literal('member'),
  today: daySchema,
  membership: z
    .strictObject({ package_name: z.string(), starts_on: daySchema, ends_on: daySchema, state: stateSchema })
    .nullable(),
  visits_this_month: countSchema,
  visits_last_month: countSchema,
  recent_visits: z.array(momentSchema).max(4),
  coaching_packs: z.array(
    z.strictObject({
      id: z.uuid(),
      package_name: z.string(),
      coach_name: z.string().nullable(),
      sessions_left: z.number().int().positive(),
      session_count: z.number().int().positive(),
    }),
  ),
  next_session: z
    .strictObject({
      id: z.uuid(),
      coach_name: z.string().nullable(),
      starts_at: momentSchema,
      ends_at: momentSchema,
      type: z.string(),
    })
    .nullable(),
  gym_status: gymStatusSchema,
});

export const dashboardSchema = z.discriminatedUnion('view', [
  adminDashboardSchema,
  staffDashboardSchema,
  coachDashboardSchema,
  memberDashboardSchema,
]);

export const salesReportSchema = z.strictObject({
  ...periodFields,
  currency: z.literal('PHP'),
  summary: breakdownSchema,
  change_percent: z.number().int().nullable(),
  days: z.array(z.strictObject({ ...breakdownFields, day: daySchema })),
  staff: z.array(
    z.strictObject({ user_id: z.uuid(), name: z.string().nullable(), count: countSchema, total: moneySchema }),
  ),
});

export const attendanceReportSchema = z.strictObject({
  ...periodFields,
  check_ins: countSchema,
  check_ins_per_day: z.number().min(0),
  walk_ins: countSchema,
  members_who_came: countSchema,
  active_members: countSchema,
  days: z.array(z.strictObject({ day: daySchema, check_ins: countSchema, walk_ins: countSchema })),
  busy_hours: z.array(busyHourSchema),
  busiest: busyHourSchema.nullable(),
  inactive_members: z.array(
    z.strictObject({
      member_id: z.uuid(),
      name: z.string(),
      last_visit_on: daySchema.nullable(),
      membership_ends_on: daySchema,
      membership_state: z.enum(['active', 'expiring']),
    }),
  ),
});

export const auditEventSchema = z.strictObject({
  id: z.uuid(),
  occurred_at: momentSchema,
  actor: z.strictObject({
    type: z.enum(['user', 'anonymous', 'system']),
    id: z.uuid().nullable(),
    name: z.string().nullable(),
  }),
  action: z.string().regex(/^[a-z_]+(\.[a-z_]+)+$/),
  outcome: z.enum(['success', 'failure', 'denied']),
  reason: z.string().nullable(),
  target_type: z.string().nullable(),
  target_label: z.string().nullable(),
  person_name: z.string().nullable(),
  changes: z.array(
    z.strictObject({
      field: z.string(),
      is_value_shown: z.boolean(),
      before: z.json(),
      after: z.json(),
    }),
  ),
});
