import type { Metadata } from 'next';

import CustomSignInFrame from '../_components/custom-sign-in-frame';
import CustomSetPassword from './_components/custom-set-password';

export const metadata: Metadata = { title: 'Set your password' };

const SetPasswordPage = () => (
  <CustomSignInFrame
    title="Set your password"
    description="You’ll sign in with it and the email or contact number on your account."
    footer="Saving a new password signs you out on every device."
    className="lg:max-w-90"
  >
    <CustomSetPassword />
  </CustomSignInFrame>
);

export default SetPasswordPage;
