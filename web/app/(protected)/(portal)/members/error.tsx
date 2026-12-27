'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type MembersErrorProps = {
  error: unknown;
  retry: () => void;
};

const MembersError = ({ retry }: MembersErrorProps) => <CustomErrorState title="Couldn't load members" onRetry={retry} />;

export default MembersError;
