'use client';

import { setUpPin } from '@/actions/pin';
import CustomPinForm from '@/components/custom/custom-pin-form';

import CustomOnboardingFrame from './custom-onboarding-frame';

type CustomPinStepProps = {
  title: string;
  returnPath: string;
};

const CustomPinStep = ({ title, returnPath }: CustomPinStepProps) => (
  <CustomOnboardingFrame
    step="pin"
    title={title}
    description="Choose 6 digits only you know. We ask for them every 15 minutes, so nobody else can use your account on this device."
  >
    <CustomPinForm
      submitLabel="Set PIN"
      hasPassword={false}
      onSubmit={(formData) => setUpPin(returnPath, formData)}
    />
  </CustomOnboardingFrame>
);

export default CustomPinStep;
