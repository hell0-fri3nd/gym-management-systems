'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type ReportsErrorProps = {
  error: unknown;
  retry: () => void;
};

const ReportsError = ({ retry }: ReportsErrorProps) => <CustomErrorState title="Couldn't load the report" onRetry={retry} />;

export default ReportsError;
