import type { Metadata } from 'next';

import CustomPinSignInForm from '../../_components/custom-pin-sign-in-form';
import CustomSignInFrame from '../../_components/custom-sign-in-frame';

export const metadata: Metadata = { title: 'Sign in with your PIN' };

const PinSignInPage = () => (
  <CustomSignInFrame
    title="Enter your PIN"
    description="Staff sign in with their 6-digit PIN."
    footer="Forgot your PIN? Ask the Admin to reset it."
    className="lg:max-w-80"
  >
    <CustomPinSignInForm />
  </CustomSignInFrame>
);

export default PinSignInPage;
