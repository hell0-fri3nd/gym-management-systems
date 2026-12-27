'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type ProtectedErrorProps = {
  error: unknown;
  retry: () => void;
};

const ProtectedError = ({ retry }: ProtectedErrorProps) => (
  <main className="flex flex-1 items-center justify-center p-4">
    <CustomErrorState title="Couldn't load your account" onRetry={retry} />
  </main>
);

export default ProtectedError;
