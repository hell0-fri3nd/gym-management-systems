'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type PackagesErrorProps = {
  error: unknown;
  retry: () => void;
};

const PackagesError = ({ retry }: PackagesErrorProps) => <CustomErrorState title="Couldn't load packages" onRetry={retry} />;

export default PackagesError;
