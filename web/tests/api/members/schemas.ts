import { z } from 'zod';

import { amountSchema } from '../billing/schemas';

export const accountNumberSchema = z.string().regex(/^GYM-\d{5}$/);

export const memberListItemSchema = z.strictObject({
  id: z.uuid(),
  account_number: accountNumberSchema,
  name: z.string(),
  contact_number: z.string().regex(/^\d{11}$/),
  email: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.iso.datetime(),
  membership: z
    .strictObject({
      id: z.uuid(),
      package_id: z.uuid(),
      package_name: z.string(),
      starts_on: z.iso.date(),
      ends_on: z.iso.date(),
      status: z.enum(['active', 'expiring', 'expired']),
    })
    .nullable(),
});

export const memberSchema = memberListItemSchema.extend({
  birth_date: z.iso.date(),
  emergency_contact_name: z.string(),
  emergency_contact_number: z.string().regex(/^\d{11}$/),
  consented_at: z.iso.datetime(),
});

export const registeredSchema = z.strictObject({
  id: z.uuid(),
  account_number: accountNumberSchema,
  name: z.string(),
  membership_id: z.uuid(),
  membership_ends_on: z.iso.date(),
  payment_id: z.uuid(),
  amount: amountSchema,
  currency: z.literal('PHP'),
  is_password_link_sent: z.boolean(),
});

export const signedInSchema = z.object({ id: z.uuid(), name: z.string() });
