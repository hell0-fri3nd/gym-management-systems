'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type RenewMembershipErrorProps = {
  error: unknown;
  retry: () => void;
};

const RenewMembershipError = ({ retry }: RenewMembershipErrorProps) => <CustomErrorState title="Couldn't load the renewal" onRetry={retry} />;

export default RenewMembershipError;
