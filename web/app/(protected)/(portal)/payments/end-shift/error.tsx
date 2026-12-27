'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type EndShiftErrorProps = {
  error: unknown;
  retry: () => void;
};

const EndShiftError = ({ retry }: EndShiftErrorProps) => <CustomErrorState title="Couldn't load your shift" onRetry={retry} />;

export default EndShiftError;
