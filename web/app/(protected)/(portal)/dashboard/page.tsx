import type { Metadata } from 'next';
import { z } from 'zod';

import { dashboardData } from '@/data/dashboard';
import { notificationData } from '@/data/notification';
import { visitData } from '@/data/visit';
import { getDashboardView } from '@/lib/navigation';
import { requireRole } from '@/lib/session';

import CustomAdminDashboard from './_components/custom-admin-dashboard';
import CustomCoachDashboard from './_components/custom-coach-dashboard';
import CustomMemberDashboard from './_components/custom-member-dashboard';
import CustomStaffDashboard from './_components/custom-staff-dashboard';

export const metadata: Metadata = { title: 'Dashboard' };

const searchSchema = z.object({ view: z.string().optional().catch(undefined) });

const DashboardPage = async ({ searchParams }: PageProps<'/dashboard'>) => {
  const { name, roles } = await requireRole('/dashboard');
  const { view: requestedView } = searchSchema.parse(await searchParams);
  const view = getDashboardView(requestedView, roles);

  if (view === 'admin') {
    return <CustomAdminDashboard dashboard={await dashboardData.getAdmin()} />;
  }

  if (view === 'coach') {
    return <CustomCoachDashboard dashboard={await dashboardData.getCoach()} />;
  }

  if (view === 'staff') {
    return <CustomStaffDashboard dashboard={await dashboardData.getStaff()} />;
  }

  const [dashboard, { renewal_notice: renewalNotice }, visit] = await Promise.all([
    dashboardData.getMember(),
    notificationData.get(),
    visitData.findOwn(),
  ]);

  return <CustomMemberDashboard name={name} dashboard={dashboard} renewalNotice={renewalNotice} visit={visit} />;
};

export default DashboardPage;
