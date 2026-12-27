'use server';

import { revalidatePath } from 'next/cache';

import { notificationData } from '@/data/notification';
import { toActionFailure } from '@/lib/errors';
import { getCurrentUser } from '@/lib/session';
import type { ActionFailure } from '@/types/action';
import { notificationIdSchema } from '@/types/notification';

const ALREADY_CLOSED = 'This one is already closed. Reload the page.';

export const dismissNotification = async (notificationId: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const id = notificationIdSchema.safeParse(notificationId);

  if (!id.success) return { ok: false, error: ALREADY_CLOSED };

  try {
    await notificationData.dismiss(id.data);
  } catch (error) {
    return toActionFailure(error, { notification_not_found: ALREADY_CLOSED });
  }

  revalidatePath('/', 'layout');
  return null;
};

export const markNotificationsRead = async (): Promise<ActionFailure | null> => {
  await getCurrentUser();

  try {
    await notificationData.markAllRead();
  } catch (error) {
    return toActionFailure(error, {});
  }

  revalidatePath('/', 'layout');
  return null;
};
