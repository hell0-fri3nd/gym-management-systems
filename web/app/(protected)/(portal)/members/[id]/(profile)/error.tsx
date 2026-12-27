'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type MemberErrorProps = {
  error: unknown;
  retry: () => void;
};

const MemberError = ({ retry }: MemberErrorProps) => <CustomErrorState title="Couldn't load this member" onRetry={retry} />;

export default MemberError;
