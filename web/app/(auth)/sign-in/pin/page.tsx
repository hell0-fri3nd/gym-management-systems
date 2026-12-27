import type { Metadata } from 'next';

import { signInParamsSchema } from '@/lib/sign-in-paths';

import CustomPinSignInForm from '../../_components/custom-pin-sign-in-form';
import CustomSignInFrame from '../../_components/custom-sign-in-frame';

export const metadata: Metadata = { title: 'Enter your PIN' };

const PinSignInPage = async ({ searchParams }: PageProps<'/sign-in/pin'>) => {
  const { next } = signInParamsSchema.parse(await searchParams);

  return (
    <CustomSignInFrame
      title="Enter your PIN"
      description="You’re still signed in on this device. Enter your 6-digit PIN to continue."
      footer="Forgot your PIN? Ask the Admin to reset it."
      className="lg:max-w-80"
    >
      <CustomPinSignInForm returnPath={next} />
    </CustomSignInFrame>
  );
};

export default PinSignInPage;
