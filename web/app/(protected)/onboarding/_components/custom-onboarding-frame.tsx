import type { ReactNode } from 'react';

import CustomStepper from '@/components/custom/custom-stepper';
import { ONBOARDING_STEPS, type OnboardingStep } from '@/lib/onboarding';

type CustomOnboardingFrameProps = {
  step: OnboardingStep;
  title: string;
  description: string;
  children: ReactNode;
};

const STEP_NAMES = {
  pin: 'PIN',
  body: 'Body',
  theme: 'Theme',
} as const satisfies Record<OnboardingStep, string>;

const CustomOnboardingFrame = ({ step, title, description, children }: CustomOnboardingFrameProps) => (
  <>
    <CustomStepper
      steps={ONBOARDING_STEPS.map((name) => STEP_NAMES[name])}
      current={ONBOARDING_STEPS.indexOf(step) + 1}
    />
    <div className="flex flex-col gap-2">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
    {children}
  </>
);

export default CustomOnboardingFrame;
