'use server';

import { revalidatePath } from 'next/cache';

import { userData } from '@/data/user';
import { toActionFailure } from '@/lib/errors';
import { getCurrentUser, startSession } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import { passwordChangeSchema, profileInputSchema } from '@/types/account';
import type { ActionFailure } from '@/types/action';

const CHECK_DETAILS = 'Check the details, then try again.';

const PROFILE_MESSAGES = {
  email_taken: 'Another account already uses this email.',
  contact_number_taken: 'Another account already uses this contact number.',
};

const PASSWORD_MESSAGES = {
  rate_limited: 'Too many wrong passwords. Wait 15 minutes, then try again.',
  password_already_changed: 'Your password was just changed. Reload this page, then try again.',
};

export const saveProfile = async (body: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const input = profileInputSchema.safeParse(body);

  if (!input.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(input.error) };

  try {
    await userData.updateProfile(input.data);
  } catch (error) {
    return toActionFailure(error, PROFILE_MESSAGES);
  }

  revalidatePath('/', 'layout');
  return null;
};

export const changePassword = async (body: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const input = passwordChangeSchema.safeParse(body);

  if (!input.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(input.error) };

  try {
    await startSession(await userData.changePassword(input.data));
  } catch (error) {
    return toActionFailure(error, PASSWORD_MESSAGES);
  }

  revalidatePath('/account');
  return null;
};

export const endOtherSessions = async (): Promise<ActionFailure | null> => {
  await getCurrentUser();

  try {
    await startSession(await userData.endOtherSessions());
  } catch (error) {
    return toActionFailure(error, {});
  }

  revalidatePath('/account');
  return null;
};
