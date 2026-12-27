'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type StaffAccountsErrorProps = {
  error: unknown;
  retry: () => void;
};

const StaffAccountsError = ({ retry }: StaffAccountsErrorProps) => <CustomErrorState title="Couldn't load the accounts" onRetry={retry} />;

export default StaffAccountsError;
