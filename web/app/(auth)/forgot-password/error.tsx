'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type ForgotPasswordErrorProps = {
  error: unknown;
  retry: () => void;
};

const ForgotPasswordError = ({ retry }: ForgotPasswordErrorProps) => <CustomErrorState title="Couldn't load the forgot-password page" onRetry={retry} />;

export default ForgotPasswordError;
