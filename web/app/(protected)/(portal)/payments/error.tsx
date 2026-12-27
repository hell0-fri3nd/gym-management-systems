'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type PaymentsErrorProps = {
  error: unknown;
  retry: () => void;
};

const PaymentsError = ({ retry }: PaymentsErrorProps) => <CustomErrorState title="Couldn't load payments" onRetry={retry} />;

export default PaymentsError;
