'use server';

import { revalidatePath } from 'next/cache';

import { reminderData } from '@/data/reminder';
import { toActionFailure } from '@/lib/errors';
import { requireRole } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure, ActionResult } from '@/types/action';
import { reminderSettingsFormSchema, type ReminderTestResult } from '@/types/reminder';

const REMINDERS_PATH = '/settings/reminders';

export const saveReminderSettings = async (settings: unknown): Promise<ActionFailure | null> => {
  await requireRole(REMINDERS_PATH);

  const input = reminderSettingsFormSchema.safeParse(settings);

  if (!input.success) {
    return { ok: false, error: 'Check the details, then try again.', fieldErrors: getFieldErrors(input.error) };
  }

  try {
    await reminderData.saveSettings(input.data);
  } catch (error) {
    return toActionFailure(error, {});
  }

  revalidatePath(REMINDERS_PATH);
  return null;
};

export const sendTestReminder = async (): Promise<ActionResult<ReminderTestResult>> => {
  await requireRole(REMINDERS_PATH);

  try {
    const { is_sent, failure_reason } = await reminderData.sendTest();

    return { ok: true, data: { is_sent, failure_reason } };
  } catch (error) {
    return toActionFailure(error, {
      rate_limited: 'You can send 5 tests in an hour. Wait a while, then try again.',
      user_not_found: 'Your account was not found. Sign in again.',
    });
  }
};
