import type { Metadata } from 'next';

import CustomSignInForm from '../_components/custom-sign-in-form';
import CustomSignInFrame from '../_components/custom-sign-in-frame';

export const metadata: Metadata = { title: 'Sign in' };

const SignInPage = () => (
  <CustomSignInFrame
    title="Sign in"
    description="Use the email or contact number on your account."
    footer="New member? The front desk creates your account when you register."
    className="lg:max-w-90"
  >
    <CustomSignInForm />
  </CustomSignInFrame>
);

export default SignInPage;
