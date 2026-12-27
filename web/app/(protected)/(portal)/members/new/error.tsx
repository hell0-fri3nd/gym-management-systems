'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type RegisterMemberErrorProps = {
  error: unknown;
  retry: () => void;
};

const RegisterMemberError = ({ retry }: RegisterMemberErrorProps) => <CustomErrorState title="Couldn't load registration" onRetry={retry} />;

export default RegisterMemberError;
