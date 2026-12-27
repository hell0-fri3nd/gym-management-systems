'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type DashboardErrorProps = {
  error: unknown;
  retry: () => void;
};

const DashboardError = ({ retry }: DashboardErrorProps) => <CustomErrorState title="Couldn't load the dashboard" onRetry={retry} />;

export default DashboardError;
