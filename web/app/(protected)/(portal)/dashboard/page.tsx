import type { Metadata } from 'next';
import { z } from 'zod';

import { dashboardData } from '@/data/dashboard';
import { DEFAULT_DASHBOARD_VIEW, ROLES } from '@/lib/navigation';

import CustomAdminDashboard from './_components/custom-admin-dashboard';
import CustomCoachDashboard from './_components/custom-coach-dashboard';
import CustomMemberDashboard from './_components/custom-member-dashboard';
import CustomStaffDashboard from './_components/custom-staff-dashboard';

export const metadata: Metadata = { title: 'Dashboard' };

const searchSchema = z.object({ view: z.enum(ROLES).catch(DEFAULT_DASHBOARD_VIEW) });

const DashboardPage = async ({ searchParams }: PageProps<'/dashboard'>) => {
  const { view } = searchSchema.parse(await searchParams);

  if (view === 'admin') {
    return <CustomAdminDashboard dashboard={await dashboardData.getAdmin()} />;
  }

  if (view === 'coach') {
    return <CustomCoachDashboard dashboard={await dashboardData.getCoach()} />;
  }

  if (view === 'member') {
    return <CustomMemberDashboard dashboard={await dashboardData.getMember()} />;
  }

  return <CustomStaffDashboard dashboard={await dashboardData.getStaff()} />;
};

export default DashboardPage;
