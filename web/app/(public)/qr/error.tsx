'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type QrErrorProps = {
  error: unknown;
  retry: () => void;
};

const QrError = ({ retry }: QrErrorProps) => <CustomErrorState title="Couldn’t load the QR code" onRetry={retry} />;

export default QrError;
