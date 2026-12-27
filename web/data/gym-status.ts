import 'server-only';

import { apiFetch } from '@/data/api-client';
import { ApiError } from '@/lib/errors';
import { type GymStatus, gymStatusSchema } from '@/types/gym-status';

const STATUS_TIMEOUT_MS = 3_000;

const nullWhenRefused = (error: unknown) => {
  if (error instanceof ApiError) return null;
  throw error;
};

export const gymStatusData = {
  find: (): Promise<GymStatus | null> =>
    apiFetch('/public/gym-status', {
      schema: gymStatusSchema,
      isPublic: true,
      timeoutMs: STATUS_TIMEOUT_MS,
    }).catch(nullWhenRefused),
};
