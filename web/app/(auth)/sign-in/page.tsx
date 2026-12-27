import type { Metadata } from 'next';

import { signInParamsSchema } from '@/lib/sign-in-paths';

import CustomSignInForm from '../_components/custom-sign-in-form';
import CustomSignInFrame from '../_components/custom-sign-in-frame';
import CustomSignInNotice from '../_components/custom-sign-in-notice';

export const metadata: Metadata = { title: 'Sign in' };

const SignInPage = async ({ searchParams }: PageProps<'/sign-in'>) => {
  const { next, reason } = signInParamsSchema.parse(await searchParams);

  return (
    <CustomSignInFrame
      title="Sign in"
      description="Use the email or contact number on your account."
      footer="New member? The front desk creates your account when you register."
      className="lg:max-w-90"
    >
      {reason && <CustomSignInNotice reason={reason} />}
      <CustomSignInForm returnPath={next} />
      <p className="border-t pt-8 text-center text-xs text-muted-foreground">
        No account? Scan the QR at the front desk to check in as a guest.
      </p>
    </CustomSignInFrame>
  );
};

export default SignInPage;
