import 'server-only';

import type { z } from 'zod';

import { apiFetch } from '@/data/api-client';
import type { Role } from '@/lib/navigation';
import { toQueryString } from '@/lib/query';
import {
  type AdminDashboard,
  adminDashboardSchema,
  type CoachDashboard,
  coachDashboardSchema,
  type MemberDashboard,
  memberDashboardSchema,
  type StaffDashboard,
  staffDashboardSchema,
} from '@/types/dashboard';

const read = <Output>(view: Role, schema: z.ZodType<Output>): Promise<Output> =>
  apiFetch(`/reports/dashboard${toQueryString({ view })}`, { schema });

export const dashboardData = {
  getAdmin: (): Promise<AdminDashboard> => read('admin', adminDashboardSchema),
  getStaff: (): Promise<StaffDashboard> => read('staff', staffDashboardSchema),
  getCoach: (): Promise<CoachDashboard> => read('coach', coachDashboardSchema),
  getMember: (): Promise<MemberDashboard> => read('member', memberDashboardSchema),
};
