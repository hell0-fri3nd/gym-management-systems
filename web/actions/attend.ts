'use server';

import { revalidatePath } from 'next/cache';

import { visitData } from '@/data/visit';
import { toActionFailure } from '@/lib/errors';
import { getFieldErrors } from '@/lib/validation';
import { forgetVisitCode, readVisitCode, saveVisitCode } from '@/lib/visit-code';
import type { ActionFailure, ActionResult } from '@/types/action';
import { attendFormSchema, type AttendVisit } from '@/types/visit';

const ATTEND_PATH = '/attend';

const FORM_MESSAGES = {
  rate_limited: 'Too many tries with this email. Wait 15 minutes, or ask the staff to check you in.',
  guest_already_exists: 'We couldn’t save this form. Ask the staff to check you in.',
};

const CHECK_OUT_MESSAGES = {
  visit_not_checked_in: 'You are not checked in yet. Show this screen at the desk.',
};

export const sendAttendForm = async (formData: unknown): Promise<ActionFailure | null> => {
  const input = attendFormSchema.safeParse(formData instanceof FormData ? Object.fromEntries(formData) : {});

  if (!input.success) {
    return { ok: false, error: 'Check the details, then try again.', fieldErrors: getFieldErrors(input.error) };
  }

  try {
    const { visit_code: visitCode } = await visitData.sendForm(input.data);

    await saveVisitCode(visitCode);
  } catch (error) {
    return toActionFailure(error, FORM_MESSAGES);
  }

  revalidatePath(ATTEND_PATH);
  return null;
};

export const checkOutAttendVisit = async (): Promise<ActionResult<AttendVisit | null>> => {
  const visitCode = await readVisitCode();

  try {
    const visit = visitCode ? await visitData.checkOutCurrent(visitCode) : null;

    if (visit?.state !== 'waiting_to_leave') await forgetVisitCode();

    revalidatePath(ATTEND_PATH);
    return { ok: true, data: visit };
  } catch (error) {
    return toActionFailure(error, CHECK_OUT_MESSAGES);
  }
};

export const forgetAttendVisit = async (): Promise<void> => {
  await forgetVisitCode();
  revalidatePath(ATTEND_PATH);
};
