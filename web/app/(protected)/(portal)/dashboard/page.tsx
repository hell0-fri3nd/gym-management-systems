import type { Metadata } from 'next';
import { z } from 'zod';

import { dashboardData } from '@/data/dashboard';
import { getDashboardView } from '@/lib/navigation';
import { requireRole } from '@/lib/session';

import CustomAdminDashboard from './_components/custom-admin-dashboard';
import CustomCoachDashboard from './_components/custom-coach-dashboard';
import CustomMemberDashboard from './_components/custom-member-dashboard';
import CustomStaffDashboard from './_components/custom-staff-dashboard';

export const metadata: Metadata = { title: 'Dashboard' };

const searchSchema = z.object({ view: z.string().optional().catch(undefined) });

const DashboardPage = async ({ searchParams }: PageProps<'/dashboard'>) => {
  const { roles } = await requireRole('/dashboard');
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

  return <CustomMemberDashboard dashboard={await dashboardData.getMember()} />;
};

export default DashboardPage;
