import type { Metadata } from 'next';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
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
      <div className="flex flex-col gap-3 border-t pt-8">
        <Button variant="outline" asChild className="w-full">
          <Link href="/attend">Check in as a guest</Link>
        </Button>
        <p className="text-center text-xs text-muted-foreground">No account needed. Pay at the front desk.</p>
      </div>
    </CustomSignInFrame>
  );
};

export default SignInPage;
