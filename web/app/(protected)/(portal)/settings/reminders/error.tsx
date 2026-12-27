'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type RemindersErrorProps = {
  error: unknown;
  retry: () => void;
};

const RemindersError = ({ retry }: RemindersErrorProps) => <CustomErrorState title="Couldn't load reminder settings" onRetry={retry} />;

export default RemindersError;
