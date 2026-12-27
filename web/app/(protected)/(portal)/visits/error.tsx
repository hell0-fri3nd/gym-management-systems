'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type VisitsErrorProps = {
  error: unknown;
  retry: () => void;
};

const VisitsError = ({ retry }: VisitsErrorProps) => <CustomErrorState title="Couldn’t load your attendance" onRetry={retry} />;

export default VisitsError;
