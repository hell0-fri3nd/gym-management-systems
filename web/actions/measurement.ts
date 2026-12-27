'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { measurementData } from '@/data/measurement';
import { toActionFailure } from '@/lib/errors';
import { createOnboardingHref } from '@/lib/onboarding';
import { getCurrentUser } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure } from '@/types/action';
import { type BodyMeasurement, bodyMeasurementSchema, MEASUREMENT_INPUT_SCHEMAS, unitSchema } from '@/types/measurement';

const CHECK_DETAILS = 'Check the details, then try again.';

const store = async (body: BodyMeasurement): Promise<ActionFailure | null> => {
  try {
    await measurementData.save(body);
  } catch (error) {
    return toActionFailure(error, {});
  }

  revalidatePath('/calculators');
  return null;
};

export const saveMeasurement = async (body: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const input = bodyMeasurementSchema.safeParse(body);

  if (!input.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(input.error) };

  return store(input.data);
};

export const deleteMeasurement = async (): Promise<ActionFailure | null> => {
  await getCurrentUser();

  try {
    await measurementData.delete();
  } catch (error) {
    return toActionFailure(error, {});
  }

  revalidatePath('/calculators');
  return null;
};

export const setUpMeasurement = async (returnPath: unknown, formData: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const form = formData instanceof FormData ? Object.fromEntries(formData) : {};
  const input = MEASUREMENT_INPUT_SCHEMAS[unitSchema.catch('metric').parse(form.unit)].safeParse(form);

  if (!input.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(input.error) };

  const failure = await store(input.data);

  if (failure) return failure;

  redirect(createOnboardingHref('theme', returnPath));
};
