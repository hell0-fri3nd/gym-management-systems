import { z } from 'zod';

import { ROLES } from '@/lib/navigation';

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
