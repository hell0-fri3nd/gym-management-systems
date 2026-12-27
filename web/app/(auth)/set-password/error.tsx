'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type SetPasswordErrorProps = {
  error: unknown;
  retry: () => void;
};

const SetPasswordError = ({ retry }: SetPasswordErrorProps) => <CustomErrorState title="Couldn't load the set-password page" onRetry={retry} />;

export default SetPasswordError;
