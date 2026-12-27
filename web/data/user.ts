import 'server-only';

import { z } from 'zod';

import { apiFetch } from '@/data/api-client';
import { type PinStatus, pinStatusSchema } from '@/types/account';

type NewPin = {
  new_pin: string;
  password?: string;
};

export const userData = {
  getPinStatus: (): Promise<PinStatus> => apiFetch('/users/me', { schema: pinStatusSchema }),

  changePin: ({ new_pin, password }: NewPin): Promise<undefined> =>
    apiFetch('/users/me/pin', { method: 'PATCH', body: { new_pin, password }, schema: z.undefined() }),
};
