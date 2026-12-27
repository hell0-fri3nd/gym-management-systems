'use server';

import { redirect } from 'next/navigation';

import { authData } from '@/data/auth';
import { toActionFailure } from '@/lib/errors';
import { createSignInHref, SIGN_IN_PATH } from '@/lib/sign-in-paths';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure, ActionResult } from '@/types/action';
import { passwordLinkRequestSchema, passwordSettingSchema } from '@/types/auth';

const CHECK_DETAILS = 'Check the details, then try again.';

const LINK_MESSAGES = { rate_limited: 'Too many requests for a link. Wait an hour, then try again.' };

const PASSWORD_MESSAGES = { rate_limited: 'Too many tries. Wait 15 minutes, then try again.' };

const readForm = (formData: unknown): Record<string, unknown> =>
  formData instanceof FormData ? Object.fromEntries(formData) : {};

export const requestPasswordLink = async (
  _state: ActionResult<null> | null,
  formData: FormData,
): Promise<ActionResult<null> | null> => {
  const input = passwordLinkRequestSchema.safeParse(readForm(formData));

  if (!input.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(input.error) };

  try {
    await authData.requestPasswordLink(input.data);
  } catch (error) {
    return toActionFailure(error, LINK_MESSAGES);
  }

  return { ok: true, data: null };
};

export const setPassword = async (
  _state: ActionFailure | null,
  formData: FormData,
): Promise<ActionFailure | null> => {
  const input = passwordSettingSchema.safeParse(readForm(formData));

  if (!input.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(input.error) };

  try {
    await authData.setPassword(input.data);
  } catch (error) {
    return toActionFailure(error, PASSWORD_MESSAGES);
  }

  redirect(createSignInHref(SIGN_IN_PATH, { reason: 'password_set' }));
};
