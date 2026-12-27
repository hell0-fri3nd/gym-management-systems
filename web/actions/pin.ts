'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { userData } from '@/data/user';
import { toActionFailure } from '@/lib/errors';
import { createOnboardingHref } from '@/lib/onboarding';
import { getCurrentUser } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import { pinChangeSchema, pinSetupSchema } from '@/types/account';
import type { ActionFailure } from '@/types/action';

const PIN_MESSAGES = { rate_limited: 'Too many wrong passwords. Wait 15 minutes, then try again.' };

const savePin = async (
  schema: typeof pinSetupSchema | typeof pinChangeSchema,
  formData: unknown,
): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const input = schema.safeParse(formData instanceof FormData ? Object.fromEntries(formData) : {});

  if (!input.success) {
    return { ok: false, error: 'Check the details, then try again.', fieldErrors: getFieldErrors(input.error) };
  }

  try {
    await userData.changePin(input.data);
  } catch (error) {
    return toActionFailure(error, PIN_MESSAGES);
  }

  revalidatePath('/account');
  return null;
};

export const changePin = async (formData: unknown): Promise<ActionFailure | null> =>
  savePin(pinChangeSchema, formData);

export const setUpPin = async (returnPath: unknown, formData: unknown): Promise<ActionFailure | null> => {
  const failure = await savePin(pinSetupSchema, formData);

  if (failure?.fieldErrors?.password) {
    return { ok: false, error: 'You already have a PIN. Reload this page to continue.' };
  }

  if (failure) return failure;

  redirect(createOnboardingHref('body', returnPath));
};
