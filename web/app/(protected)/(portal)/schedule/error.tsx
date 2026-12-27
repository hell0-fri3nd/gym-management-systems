'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

const ErrorPage = ({ retry }: ErrorPageProps) => (
  <CustomErrorState title="Couldn't load your schedule" onRetry={retry} />
);

export default ErrorPage;
