'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type MessengerErrorProps = {
  error: unknown;
  retry: () => void;
};

const MessengerError = ({ retry }: MessengerErrorProps) => <CustomErrorState title="Couldn't load Messenger settings" onRetry={retry} />;

export default MessengerError;
