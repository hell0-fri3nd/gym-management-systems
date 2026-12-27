'use client';

import { Skeleton } from '@/components/ui/skeleton';

import { useLinkToken } from '../_lib/use-link-token';
import CustomPasswordLinkProblem from './custom-password-link-problem';
import CustomSetPasswordForm from './custom-set-password-form';

const CustomSetPassword = () => {
  const token = useLinkToken();

  if (token === undefined) {
    return (
      <div role="status" className="flex flex-col gap-6">
        <span className="sr-only">Loading…</span>
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    );
  }

  if (token === null) return <CustomPasswordLinkProblem problem="missing" />;

  return <CustomSetPasswordForm key={token} token={token} />;
};

export default CustomSetPassword;
