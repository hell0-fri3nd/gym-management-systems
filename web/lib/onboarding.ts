import { z } from 'zod';

import { HOME_PATH, returnPathSchema } from '@/lib/sign-in-paths';

export const ONBOARDING_PATH = '/onboarding';
export const ONBOARDING_STEPS = ['pin', 'body', 'theme'] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

const ONBOARDING_PATTERN = /^\/onboarding([/?]|$)/i;

const afterOnboardingSchema = returnPathSchema
  .catch(HOME_PATH)
  .transform((path) => (ONBOARDING_PATTERN.test(path) ? HOME_PATH : path));

export const onboardingParamsSchema = z.object({
  step: z.enum(ONBOARDING_STEPS).catch('pin'),
  next: afterOnboardingSchema,
});

export const createOnboardingHref = (step: OnboardingStep, next: unknown): string => {
  const returnPath = afterOnboardingSchema.parse(next);
  const params = new URLSearchParams({ step });

  if (returnPath !== HOME_PATH) params.set('next', returnPath);

  return `${ONBOARDING_PATH}?${params}`;
};
