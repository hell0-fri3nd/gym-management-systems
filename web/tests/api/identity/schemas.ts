import { z } from 'zod';

const roleSchema = z.enum(['admin', 'staff', 'coach', 'member']);

export const accessTokenSchema = z.strictObject({
  access_token: z.string().min(1),
  access_token_expires_at: z.iso.datetime(),
});

export const tokenPairSchema = accessTokenSchema.extend({
  refresh_token: z.string().min(1),
  refresh_token_expires_at: z.iso.datetime(),
});

export const claimsSchema = z.object({
  sub: z.uuid(),
  sid: z.uuid(),
  type: z.enum(['access', 'refresh']),
  roles: z.array(roleSchema).optional(),
  iat: z.number().int(),
  exp: z.number().int(),
});

export const signedInSchema = z.strictObject({
  id: z.uuid(),
  email: z.string().nullable(),
  name: z.string(),
  roles: z.array(roleSchema),
});

export const profileSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  contact_number: z.string().regex(/^\d{11}$/),
  email: z.string().nullable(),
  roles: z.array(roleSchema),
  specialty: z.string().nullable(),
  account_number: z
    .string()
    .regex(/^GYM-\d{5,}$/)
    .nullable(),
  has_pin: z.boolean(),
});

export const accountSchema = profileSchema.extend({
  is_active: z.boolean(),
  has_password: z.boolean(),
  last_seen_at: z.iso.datetime().nullable(),
  created_at: z.iso.datetime(),
});

export const createdAccountSchema = accountSchema.extend({ is_password_link_sent: z.boolean() });

export const sessionSchema = z.strictObject({
  id: z.uuid(),
  signed_in_at: z.iso.datetime(),
  user_agent: z.string().nullable(),
  is_current: z.boolean(),
});

export const measurementSchema = z.strictObject({
  height_cm: z.string().regex(/^\d{1,3}\.\d{2}$/),
  weight_kg: z.string().regex(/^\d{1,3}\.\d{2}$/),
  updated_at: z.iso.datetime(),
});

export const eventPageSchema = z.object({
  items: z.array(z.object({ target_label: z.string().nullable(), changes: z.array(z.unknown()) })),
  total: z.number().int(),
});

export type TokenPair = z.infer<typeof tokenPairSchema>;
export type Claims = z.infer<typeof claimsSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type CreatedAccount = z.infer<typeof createdAccountSchema>;
export type Measurement = z.infer<typeof measurementSchema>;
