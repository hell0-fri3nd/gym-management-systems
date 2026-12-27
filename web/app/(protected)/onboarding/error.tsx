'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type OnboardingErrorProps = {
  error: unknown;
  retry: () => void;
};

const OnboardingError = ({ retry }: OnboardingErrorProps) => (
  <CustomErrorState title="Couldn't load this step" onRetry={retry} />
);

export default OnboardingError;
