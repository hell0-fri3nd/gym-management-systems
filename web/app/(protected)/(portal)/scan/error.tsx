'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type ScanErrorProps = {
  error: unknown;
  retry: () => void;
};

const ScanError = ({ retry }: ScanErrorProps) => <CustomErrorState title="Couldn’t load check in" onRetry={retry} />;

export default ScanError;
