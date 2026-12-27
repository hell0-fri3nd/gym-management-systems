'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type AccountErrorProps = {
  error: unknown;
  retry: () => void;
};

const AccountError = ({ retry }: AccountErrorProps) => <CustomErrorState title="Couldn't load your account" onRetry={retry} />;

export default AccountError;
