'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type AttendanceErrorProps = {
  error: unknown;
  retry: () => void;
};

const AttendanceError = ({ retry }: AttendanceErrorProps) => (
  <CustomErrorState title="Couldn’t load the attendance" onRetry={retry} />
);

export default AttendanceError;
