import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { measurementData } from '@/data/measurement';
import { userData } from '@/data/user';
import { createOnboardingHref, type OnboardingStep, onboardingParamsSchema } from '@/lib/onboarding';
import { getCurrentUser } from '@/lib/session';

import CustomBodyStep from './_components/custom-body-step';
import CustomPinStep from './_components/custom-pin-step';
import CustomThemeStep from './_components/custom-theme-step';

const TITLES = {
  pin: 'Set your PIN',
  body: 'Add your height and weight',
  theme: 'Choose your theme',
} as const satisfies Record<OnboardingStep, string>;

export const generateMetadata = async ({ searchParams }: PageProps<'/onboarding'>): Promise<Metadata> => ({
  title: TITLES[onboardingParamsSchema.parse(await searchParams).step],
});

const OnboardingPage = async ({ searchParams }: PageProps<'/onboarding'>) => {
  await getCurrentUser();

  const { step, next } = onboardingParamsSchema.parse(await searchParams);
  const { has_pin: hasPin } = await userData.getPinStatus();

  if (!hasPin && step !== 'pin') redirect(createOnboardingHref('pin', next));
  if (hasPin && step === 'pin') redirect(createOnboardingHref('body', next));

  if (step === 'theme') return <CustomThemeStep title={TITLES.theme} returnPath={next} />;
  if (step === 'body') {
    return <CustomBodyStep title={TITLES.body} returnPath={next} saved={await measurementData.get()} />;
  }

  return <CustomPinStep title={TITLES.pin} returnPath={next} />;
};

export default OnboardingPage;
