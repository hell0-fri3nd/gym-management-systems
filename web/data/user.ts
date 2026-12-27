import 'server-only';

import { z } from 'zod';

import { apiFetch } from '@/data/api-client';
import { toQueryString } from '@/lib/query';
import {
  type DevicePage,
  devicePageSchema,
  type PasswordChange,
  type PinStatus,
  pinStatusSchema,
  type Profile,
  type ProfileInput,
  profileSchema,
} from '@/types/account';
import { type TokenPair, tokenPairSchema } from '@/types/auth';

type NewPin = {
  new_pin: string;
  password?: string;
};

export const DEVICE_PAGE_SIZE = 10;

export const userData = {
  getProfile: (): Promise<Profile> => apiFetch('/users/me', { schema: profileSchema }),

  updateProfile: ({ email, ...input }: ProfileInput): Promise<Profile> =>
    apiFetch('/users/me', { method: 'PATCH', body: { ...input, email: email || null }, schema: profileSchema }),

  changePassword: ({ current_password, new_password }: PasswordChange): Promise<TokenPair> =>
    apiFetch('/users/me/password', {
      method: 'PATCH',
      body: { current_password, new_password },
      schema: tokenPairSchema,
    }),

  listDevices: (page: number): Promise<DevicePage> =>
    apiFetch(`/users/me/sessions${toQueryString({ page, size: DEVICE_PAGE_SIZE })}`, { schema: devicePageSchema }),

  endOtherSessions: (): Promise<TokenPair> =>
    apiFetch('/users/me/sessions', { method: 'DELETE', schema: tokenPairSchema }),

  getPinStatus: (): Promise<PinStatus> => apiFetch('/users/me', { schema: pinStatusSchema }),

  changePin: ({ new_pin, password }: NewPin): Promise<undefined> =>
    apiFetch('/users/me/pin', { method: 'PATCH', body: { new_pin, password }, schema: z.undefined() }),
};
