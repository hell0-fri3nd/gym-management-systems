import { z } from 'zod';

import { ROLES } from '@/lib/navigation';
import { contactNumberSchema, requiredTextSchema } from '@/lib/validation';

export const MIN_PASSWORD_LENGTH = 12;
export const PIN_LENGTH = 6;

export const STAFF_ROLES = ['staff', 'coach', 'admin'] as const;
export const ACCOUNT_TABS = ['accounts', 'activity'] as const;
export const ACTIVITY_FILTERS = ['all', 'money', 'members', 'sign-in'] as const;

export const staffRoleSchema = z.enum(STAFF_ROLES);

export type StaffRole = z.infer<typeof staffRoleSchema>;

export const staffAccountSchema = z.object({
  id: z.string(),
  full_name: z.string(),
  role: staffRoleSchema,
  contact_number: z.string(),
  email: z.string(),
  has_pin: z.boolean(),
  last_seen_label: z.string(),
  is_active: z.boolean(),
  is_self: z.boolean(),
});

export type StaffAccount = z.infer<typeof staffAccountSchema>;

export const activityEntrySchema = z.object({
  id: z.string(),
  time_label: z.string(),
  actor: z.string(),
  action: z.string(),
  details: z.string(),
  category: z.enum(['money', 'members', 'sign-in', 'accounts']),
});

export type ActivityEntry = z.infer<typeof activityEntrySchema>;

export const staffAccountsParamsSchema = z.object({
  tab: z.enum(ACCOUNT_TABS).catch('accounts'),
  q: z.string().trim().catch(''),
  type: z.enum(ACTIVITY_FILTERS).catch('all'),
});

export type ActivityFilters = Pick<z.infer<typeof staffAccountsParamsSchema>, 'q' | 'type'>;

export const deviceSchema = z.object({
  id: z.string(),
  name: z.string(),
  last_seen_label: z.string(),
  is_current: z.boolean(),
});

export type Device = z.infer<typeof deviceSchema>;

export const profileSchema = z.object({
  role: z.enum(ROLES),
  full_name: z.string(),
  contact_number: z.string(),
  email: z.string(),
  devices: z.array(deviceSchema),
});

export type Profile = z.infer<typeof profileSchema>;

export const pinStatusSchema = z.object({ has_pin: z.boolean() });

export type PinStatus = z.infer<typeof pinStatusSchema>;

export const gymNowSchema = z.object({
  opens_hour: z.number().int(),
  closes_hour: z.number().int(),
  peak_start_hour: z.number().int(),
  peak_end_hour: z.number().int(),
  hours: z.array(z.object({ hour: z.number().int(), level: z.number() })),
});

export type GymNow = z.infer<typeof gymNowSchema>;

const optionalEmailSchema = z.string().trim().pipe(z.union([z.literal(''), z.email()], 'Enter an email like name@email.com.'));

const pinSchema = z.string().regex(new RegExp(`^\\d{${PIN_LENGTH}}$`), `Enter all ${PIN_LENGTH} digits.`);

export const signInSchema = z.object({
  identifier: requiredTextSchema('Enter your email or contact number.').pipe(
    z.union([z.email(), contactNumberSchema], 'Enter an email, or a contact number with 11 digits.'),
  ),
  password: z.string().min(1, 'Enter your password.'),
});

export const pinSignInSchema = z.object({ pin: pinSchema });

export const profileInputSchema = z.object({
  full_name: requiredTextSchema('Enter your full name.'),
  contact_number: contactNumberSchema,
  email: optionalEmailSchema,
});

export const passwordChangeSchema = z.object({
  current_password: z.string().min(1, 'Enter your current password.'),
  new_password: z.string().min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`),
});

const newPinSchema = z.object({ new_pin: pinSchema, confirm_pin: pinSchema });

const isSamePin = (values: z.infer<typeof newPinSchema>) => values.new_pin === values.confirm_pin;

const PIN_MISMATCH = { path: ['confirm_pin'], error: "The two PINs don't match." };

export const pinSetupSchema = newPinSchema.refine(isSamePin, PIN_MISMATCH);

export const pinChangeSchema = newPinSchema
  .extend({ password: z.string().min(1, 'Enter your password.') })
  .refine(isSamePin, PIN_MISMATCH);

export const accountInputSchema = z.object({
  full_name: requiredTextSchema('Enter a full name.'),
  contact_number: contactNumberSchema,
  email: optionalEmailSchema,
  role: staffRoleSchema,
});

export type AccountInput = z.infer<typeof accountInputSchema>;
