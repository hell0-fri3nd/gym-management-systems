import 'server-only';

import { apiFetch } from '@/data/api-client';
import { toQueryString } from '@/lib/query';
import { type GymQr, gymQrSchema, gymQrValiditySchema } from '@/types/gym-qr';

export const gymQrData = {
  get: (): Promise<GymQr> => apiFetch('/gym-qr', { schema: gymQrSchema, isPublic: true }),

  isCurrent: async (code: string): Promise<boolean> => {
    const validity = await apiFetch(`/gym-qr/validity${toQueryString({ code })}`, {
      schema: gymQrValiditySchema,
      isPublic: true,
    });

    return validity.is_current;
  },
};
