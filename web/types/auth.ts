import { z } from 'zod';

import { ROLES } from '@/lib/navigation';
import { passwordChangeSchema, signInSchema } from '@/types/account';

const MAX_TOKEN_LENGTH = 200;
const LINK_NOT_VALID = 'This link does not work. Ask for a new one.';

const timestampSchema = z.iso.datetime({ offset: true });

export const accessTokenSchema = z.object({
  access_token: z.string().min(1),
  access_token_expires_at: timestampSchema,
});

export type AccessToken = z.infer<typeof accessTokenSchema>;

export const tokenPairSchema = accessTokenSchema.extend({
  refresh_token: z.string().min(1),
  refresh_token_expires_at: timestampSchema,
});

export type TokenPair = z.infer<typeof tokenPairSchema>;

export const currentUserSchema = z.object({
  id: z.uuid(),
  email: z.string().nullable(),
  name: z.string(),
  roles: z.array(z.enum(ROLES)),
});

export type CurrentUser = z.infer<typeof currentUserSchema>;

export const passwordLinkRequestSchema = signInSchema.pick({ identifier: true });

export type PasswordLinkRequest = z.infer<typeof passwordLinkRequestSchema>;

export const newPasswordSchema = z.object({ password: passwordChangeSchema.shape.new_password });

export const passwordSettingSchema = newPasswordSchema.extend({
  token: z.string(LINK_NOT_VALID).min(1, LINK_NOT_VALID).max(MAX_TOKEN_LENGTH, LINK_NOT_VALID),
});

export type PasswordSetting = z.infer<typeof passwordSettingSchema>;
