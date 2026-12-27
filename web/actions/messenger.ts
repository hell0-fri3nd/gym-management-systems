'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { messengerData } from '@/data/messenger';
import { toActionFailure } from '@/lib/errors';
import { requireRole } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure, ActionResult } from '@/types/action';
import {
  messengerAnswersFormSchema,
  messengerConnectFormSchema,
  messengerDisconnectFormSchema,
  messengerHandoverFormSchema,
  type MessengerTestResult,
  messengerTopicSchema,
} from '@/types/messenger';

const MESSENGER_PATH = '/settings/messenger';
const CHECK_DETAILS = 'Check the details, then try again.';

const MESSAGES = {
  messenger_already_connected: 'A Page is connected already. Reload the page to see it.',
  messenger_not_connected: 'No Page is connected. Connect one first.',
  messenger_not_tested: 'Test the bot first, then turn it on.',
  rate_limited: 'Too many wrong passwords. Wait 15 minutes, then try again.',
};

const save = async <Input>(
  schema: z.ZodType<Input>,
  values: unknown,
  write: (input: Input) => Promise<unknown>,
): Promise<ActionFailure | null> => {
  await requireRole(MESSENGER_PATH);

  const input = schema.safeParse(values);

  if (!input.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(input.error) };

  try {
    await write(input.data);
  } catch (error) {
    return toActionFailure(error, MESSAGES);
  }

  revalidatePath(MESSENGER_PATH);
  return null;
};

export const connectMessengerPage = async (page: unknown): Promise<ActionFailure | null> =>
  save(messengerConnectFormSchema, page, messengerData.connect);

export const saveMessengerAnswers = async (answers: unknown): Promise<ActionFailure | null> =>
  save(messengerAnswersFormSchema, answers, messengerData.update);

export const saveMessengerHandover = async (handover: unknown): Promise<ActionFailure | null> =>
  save(messengerHandoverFormSchema, handover, messengerData.update);

export const switchMessengerBot = async (isEnabled: unknown): Promise<ActionFailure | null> =>
  save(z.boolean(), isEnabled, (is_enabled) => messengerData.update({ is_enabled }));

export const disconnectMessengerPage = async (values: unknown): Promise<ActionFailure | null> =>
  save(messengerDisconnectFormSchema, values, ({ password }) => messengerData.disconnect(password));

export const testMessengerBot = async (topic: unknown): Promise<ActionResult<MessengerTestResult>> => {
  await requireRole(MESSENGER_PATH);

  const input = messengerTopicSchema.safeParse(topic);

  if (!input.success) return { ok: false, error: 'Pick one of the topics.' };

  try {
    const { reply, is_handed_to_staff } = await messengerData.test(input.data);

    revalidatePath(MESSENGER_PATH);
    return { ok: true, data: { reply, is_handed_to_staff } };
  } catch (error) {
    return toActionFailure(error, MESSAGES);
  }
};
