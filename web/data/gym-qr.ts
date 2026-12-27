import 'server-only';

import { apiFetch } from '@/data/api-client';
import { UnauthorizedError } from '@/lib/errors';
import { type GymQr, type GymQrDisplay, gymQrDisplaySchema, gymQrSchema } from '@/types/gym-qr';

const nullWhenEnded = (error: unknown) => {
  if (error instanceof UnauthorizedError) return null;
  throw error;
};

export const gymQrData = {
  startDisplay: (): Promise<GymQrDisplay> =>
    apiFetch('/gym-qr/displays', { method: 'POST', schema: gymQrDisplaySchema }),

  find: (displayToken: string): Promise<GymQr | null> =>
    apiFetch('/gym-qr', {
      headers: { 'X-Display-Token': displayToken },
      schema: gymQrSchema,
      isPublic: true,
    }).catch(nullWhenEnded),
};
