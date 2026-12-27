'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type AttendErrorProps = {
  error: unknown;
  retry: () => void;
};

const AttendError = ({ retry }: AttendErrorProps) => <CustomErrorState title="Couldn’t load the check-in page" onRetry={retry} />;

export default AttendError;
