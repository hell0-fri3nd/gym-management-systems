import type { Metadata } from 'next';

import CustomSignInFrame from '../_components/custom-sign-in-frame';
import CustomForgotPasswordForm from './_components/custom-forgot-password-form';

export const metadata: Metadata = { title: 'Forgot password' };

const ForgotPasswordPage = () => (
  <CustomSignInFrame
    title="Forgot your password?"
    description="Enter the email or contact number on your account to get a link by text."
    footer="New member? The front desk creates your account when you register."
    className="lg:max-w-90"
  >
    <CustomForgotPasswordForm />
  </CustomSignInFrame>
);

export default ForgotPasswordPage;
