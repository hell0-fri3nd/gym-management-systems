'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { packageData } from '@/data/package';
import { toActionFailure } from '@/lib/errors';
import { getCurrentUser } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure } from '@/types/action';
import { type PackageForm, packageFormSchema } from '@/types/package';

const NAME_TAKEN = 'Another package has this name.';

const PACKAGE_MESSAGES = {
  package_name_taken: NAME_TAKEN,
  package_not_found: 'This package no longer exists. Reload the page.',
  permission_denied: 'Only an Admin can change packages.',
  rate_limited: 'Too many wrong passwords. Wait 15 minutes, then try again.',
};

const save = async (
  values: unknown,
  send: (form: PackageForm) => Promise<void>,
): Promise<ActionFailure | null> => {
  const input = packageFormSchema.safeParse(values);

  if (!input.success) {
    return { ok: false, error: 'Check the details, then try again.', fieldErrors: getFieldErrors(input.error) };
  }

  try {
    await send(input.data);
  } catch (error) {
    const failure = toActionFailure(error, PACKAGE_MESSAGES);

    return failure.error === NAME_TAKEN ? { ...failure, fieldErrors: { name: NAME_TAKEN } } : failure;
  }

  revalidatePath('/packages');
  return null;
};

export const createPackage = async (values: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  return save(values, packageData.create);
};

export const updatePackage = async (id: unknown, values: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const packageId = z.uuid().safeParse(id);

  if (!packageId.success) return { ok: false, error: PACKAGE_MESSAGES.package_not_found };

  return save(values, (form) => packageData.update(packageId.data, form));
};
