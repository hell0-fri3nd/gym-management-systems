'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type SignInErrorProps = {
  error: unknown;
  retry: () => void;
};

const SignInError = ({ retry }: SignInErrorProps) => <CustomErrorState title="Couldn't load the sign-in page" onRetry={retry} />;

export default SignInError;
