'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type PinSignInErrorProps = {
  error: unknown;
  retry: () => void;
};

const PinSignInError = ({ retry }: PinSignInErrorProps) => <CustomErrorState title="Couldn't load the PIN page" onRetry={retry} />;

export default PinSignInError;
