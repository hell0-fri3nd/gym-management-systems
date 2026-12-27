'use server';

import { redirect } from 'next/navigation';

import { authData } from '@/data/auth';
import { userData } from '@/data/user';
import { ApiError, toActionFailure } from '@/lib/errors';
import { createOnboardingHref } from '@/lib/onboarding';
import { endSession, readRefreshToken, renewAccess, startSession } from '@/lib/session';
import { createSignInHref, SIGN_IN_PATH, signInParamsSchema } from '@/lib/sign-in-paths';
import { getFieldErrors } from '@/lib/validation';
import { pinSignInSchema, signInSchema } from '@/types/account';
import type { ActionFailure } from '@/types/action';

const TOO_MANY_TRIES = 'Too many tries. Wait a few minutes, then try again.';

const SIGN_IN_MESSAGES = {
  invalid_credentials: 'Those details don’t match an account. Check them, then try again.',
  rate_limited: TOO_MANY_TRIES,
};

const PIN_MESSAGES = {
  invalid_pin: 'That PIN isn’t right. Try again.',
  rate_limited: TOO_MANY_TRIES,
};

const readForm = (formData: unknown): Record<string, unknown> =>
  formData instanceof FormData ? Object.fromEntries(formData) : {};

const hasNoPin = async () => {
  try {
    return !(await userData.getPinStatus()).has_pin;
  } catch (error) {
    if (error instanceof ApiError) return false;
    throw error;
  }
};

export const signIn = async (_state: ActionFailure | null, formData: FormData): Promise<ActionFailure | null> => {
  const form = readForm(formData);
  const input = signInSchema.safeParse(form);

  if (!input.success) {
    return { ok: false, error: 'Check the details, then try again.', fieldErrors: getFieldErrors(input.error) };
  }

  try {
    await startSession(await authData.signIn(input.data));
  } catch (error) {
    return toActionFailure(error, SIGN_IN_MESSAGES);
  }

  const { next } = signInParamsSchema.parse(form);

  redirect((await hasNoPin()) ? createOnboardingHref('pin', next) : next);
};

const renewWithPin = async (refreshToken: string, pin: string) => {
  try {
    await renewAccess(await authData.refreshWithPin(refreshToken, pin));
    return null;
  } catch (error) {
    return error;
  }
};

export const continueWithPin = async (
  _state: ActionFailure | null,
  formData: FormData,
): Promise<ActionFailure | null> => {
  const form = readForm(formData);
  const { next } = signInParamsSchema.parse(form);
  const refreshToken = await readRefreshToken();

  if (!refreshToken) redirect(createSignInHref(SIGN_IN_PATH, { next, reason: 'session_ended' }));

  const input = pinSignInSchema.safeParse(form);

  if (!input.success) {
    return { ok: false, error: 'Check your PIN, then try again.', fieldErrors: getFieldErrors(input.error) };
  }

  const error = await renewWithPin(refreshToken, input.data.pin);

  if (error === null) redirect(next);

  const code = error instanceof ApiError && error.status === 401 ? error.code : null;

  if (code === 'pin_locked') redirect(createSignInHref(SIGN_IN_PATH, { next, reason: 'pin_locked' }));

  if (code === null || code === 'invalid_pin') return toActionFailure(error, PIN_MESSAGES);

  await endSession();
  redirect(createSignInHref(SIGN_IN_PATH, { next, reason: 'session_ended' }));
};

export const signOut = async (): Promise<void> => {
  const refreshToken = await readRefreshToken();

  try {
    if (refreshToken) await authData.signOut(refreshToken);
  } catch (error) {
    console.error('The API did not record a sign-out:', error instanceof ApiError ? error.code : 'unknown_error');
  }

  await endSession();
  redirect(SIGN_IN_PATH);
};
