'use server';

import { revalidatePath } from 'next/cache';

import { gymQrData } from '@/data/gym-qr';
import { QR_PATH, saveDisplayToken } from '@/lib/display-token';
import { toActionFailure } from '@/lib/errors';
import type { ActionFailure } from '@/types/action';

const START_MESSAGES = {
  permission_denied: 'Only Staff or an Admin can show the QR. Sign in with their account.',
};

export const startQrScreen = async (): Promise<ActionFailure | null> => {
  try {
    await saveDisplayToken(await gymQrData.startDisplay());
  } catch (error) {
    return toActionFailure(error, START_MESSAGES);
  }

  revalidatePath(QR_PATH);
  return null;
};
