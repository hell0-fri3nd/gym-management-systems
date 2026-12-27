'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { accountData } from '@/data/account';
import { toActionFailure } from '@/lib/errors';
import { requireRole } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import { accountInputSchema } from '@/types/account';
import type { ActionFailure, ActionResult } from '@/types/action';

const PATH = '/staff-accounts';
const CHECK_DETAILS = 'Check the details, then try again.';

const ACCOUNT_MESSAGES = {
  email_taken: 'Another account already uses this email.',
  contact_number_taken: 'Another account already uses this contact number.',
  own_admin_access: 'You can’t remove your own Admin access. Ask another Admin.',
  last_admin: 'At least one Admin must stay. Make someone else an Admin first.',
  user_not_found: 'This account no longer exists. Reload this page.',
};

const updateInputSchema = accountInputSchema.extend({ id: z.uuid() });
const activeInputSchema = z.object({ id: z.uuid(), is_active: z.boolean() });

const refuse = (error: z.ZodError): ActionFailure => ({
  ok: false,
  error: CHECK_DETAILS,
  fieldErrors: getFieldErrors(error),
});

const store = async (write: () => Promise<unknown>): Promise<ActionFailure | null> => {
  try {
    await write();
  } catch (error) {
    return toActionFailure(error, ACCOUNT_MESSAGES);
  }

  revalidatePath(PATH);
  return null;
};

export const createAccount = async (body: unknown): Promise<ActionResult<{ is_password_link_sent: boolean }>> => {
  await requireRole(PATH);

  const input = accountInputSchema.safeParse(body);

  if (!input.success) return refuse(input.error);

  try {
    const { is_password_link_sent } = await accountData.create(input.data);

    revalidatePath(PATH);
    return { ok: true, data: { is_password_link_sent } };
  } catch (error) {
    return toActionFailure(error, ACCOUNT_MESSAGES);
  }
};

export const updateAccount = async (body: unknown): Promise<ActionFailure | null> => {
  await requireRole(PATH);

  const input = updateInputSchema.safeParse(body);

  if (!input.success) return refuse(input.error);

  const { id, ...account } = input.data;

  return store(() => accountData.update(id, account));
};

export const setAccountActive = async (body: unknown): Promise<ActionFailure | null> => {
  await requireRole(PATH);

  const input = activeInputSchema.safeParse(body);

  if (!input.success) return refuse(input.error);

  return store(() => accountData.setActive(input.data.id, input.data.is_active));
};

export const resetPin = async (id: unknown): Promise<ActionFailure | null> => {
  await requireRole(PATH);

  const input = z.uuid().safeParse(id);

  if (!input.success) return refuse(input.error);

  return store(() => accountData.resetPin(input.data));
};
