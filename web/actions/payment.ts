'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { paymentData } from '@/data/payment';
import { toActionFailure } from '@/lib/errors';
import { getCurrentUser } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure, ActionResult } from '@/types/action';
import { paymentCancelSchema, type PaymentRecorded, paymentRecordSchema } from '@/types/payment';

const CHECK_DETAILS = 'Check the details, then try again.';

const RECORD_MESSAGES = {
  member_not_found: 'This member no longer exists. Search again.',
  package_not_found: 'This package no longer exists. Reload the page and choose another.',
  package_not_on_sale: 'This package is no longer on sale. Reload the page and choose another.',
  permission_denied: 'Only Staff and Admins can record a payment.',
  rate_limited: 'Too many payments in a short time. Wait 5 minutes, then try again.',
};

const CANCEL_MESSAGES = {
  payment_already_cancelled: 'This payment is already cancelled. Reload the page to see who did it.',
  payment_not_found: 'This payment no longer exists. Reload the page.',
  permission_denied: 'You are not allowed to cancel payments.',
  rate_limited: 'Too many wrong passwords. Wait 15 minutes, then try again.',
};

export const recordPayment = async (input: unknown): Promise<ActionResult<PaymentRecorded>> => {
  await getCurrentUser();

  const parsed = paymentRecordSchema.safeParse(input);

  if (!parsed.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(parsed.error) };

  try {
    const payment = await paymentData.record(parsed.data);

    revalidatePath('/payments');
    revalidatePath(`/members/${parsed.data.member_user_id}`);
    return { ok: true, data: payment };
  } catch (error) {
    return toActionFailure(error, RECORD_MESSAGES);
  }
};

export const cancelPayment = async (id: unknown, formData: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const paymentId = z.uuid().safeParse(id);
  const input = paymentCancelSchema.safeParse(formData instanceof FormData ? Object.fromEntries(formData) : {});

  if (!paymentId.success) return { ok: false, error: CANCEL_MESSAGES.payment_not_found };

  if (!input.success) {
    return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(input.error) };
  }

  try {
    await paymentData.cancel(paymentId.data, input.data);
  } catch (error) {
    return toActionFailure(error, CANCEL_MESSAGES);
  }

  revalidatePath('/payments');
  return null;
};
