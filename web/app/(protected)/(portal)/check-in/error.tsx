'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type CheckInErrorProps = {
  error: unknown;
  retry: () => void;
};

const CheckInError = ({ retry }: CheckInErrorProps) => <CustomErrorState title="Couldn't load check-in" onRetry={retry} />;

export default CheckInError;
