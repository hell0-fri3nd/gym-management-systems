import { z } from 'zod';

import { ROLES } from '@/lib/navigation';
import { contactNumberSchema, requiredTextSchema } from '@/lib/validation';
import { createPageSchema } from '@/types/page';

export const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 128;
const MAX_NAME_LENGTH = 200;
const NAME_TOO_LONG = `Use at most ${MAX_NAME_LENGTH} characters.`;
export const PIN_LENGTH = 6;

export const STAFF_ROLES = ['staff', 'coach', 'admin'] as const;
export const ACCOUNT_TABS = ['accounts', 'activity'] as const;
export const ACTIVITY_GROUPS = ['all', 'money', 'members', 'sign-in', 'accounts'] as const;
export const OUTCOMES = ['success', 'failure', 'denied'] as const;

export const staffRoleSchema = z.enum(STAFF_ROLES);

export type StaffRole = z.infer<typeof staffRoleSchema>;

const dateTimeSchema = z.iso.datetime({ offset: true });

export const accountSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  contact_number: z.string(),
  email: z.string().nullable(),
  roles: z.array(z.enum(ROLES)),
  is_active: z.boolean(),
  has_password: z.boolean(),
  has_pin: z.boolean(),
  last_seen_at: dateTimeSchema.nullable(),
});

export type Account = z.infer<typeof accountSchema>;

export const accountPageSchema = createPageSchema(accountSchema);

export type AccountPage = z.infer<typeof accountPageSchema>;

export const createdAccountSchema = accountSchema.extend({ is_password_link_sent: z.boolean() });

export type CreatedAccount = z.infer<typeof createdAccountSchema>;

export type StaffAccount = Omit<Account, 'last_seen_at'> & {
  last_seen_label: string;
  is_self: boolean;
};

export const activityEventSchema = z.object({
  id: z.uuid(),
  occurred_at: dateTimeSchema,
  actor: z.object({ type: z.string(), id: z.uuid().nullable(), name: z.string().nullable() }),
  action: z.string(),
  outcome: z.enum(OUTCOMES),
  reason: z.string().nullable(),
  target_label: z.string().nullable(),
  person_name: z.string().nullable(),
  changes: z.array(
    z.object({ field: z.string(), is_value_shown: z.boolean(), before: z.unknown(), after: z.unknown() }),
  ),
});

export type ActivityEvent = z.infer<typeof activityEventSchema>;

export const activityPageSchema = createPageSchema(activityEventSchema);

export type ActivityPage = z.infer<typeof activityPageSchema>;

const pageNumberSchema = z.coerce.number().int().min(1).catch(1);

export const FIRST_FILTER_DAY = '2000-01-01';
export const LAST_FILTER_DAY = '2100-12-31';

const filterDaySchema = z.iso
  .date()
  .refine((day) => day >= FIRST_FILTER_DAY && day <= LAST_FILTER_DAY)
  .catch('');

export const accountParamsSchema = z.object({ page: pageNumberSchema });

export const staffAccountsParamsSchema = z.object({
  tab: z.enum(ACCOUNT_TABS).catch('accounts'),
  page: pageNumberSchema,
  q: z.string().trim().max(200).catch(''),
  type: z.enum(ACTIVITY_GROUPS).catch('all'),
  actor: z.union([z.literal('all'), z.uuid()]).catch('all'),
  outcome: z.enum(['all', ...OUTCOMES]).catch('all'),
  from: filterDaySchema,
  to: filterDaySchema,
});

type StaffAccountsParams = z.infer<typeof staffAccountsParamsSchema>;

export type AccountFilters = Pick<StaffAccountsParams, 'q' | 'page'>;

export type ActivityFilters = Pick<StaffAccountsParams, 'type' | 'actor' | 'outcome' | 'from' | 'to' | 'page'>;

export const devicePageSchema = createPageSchema(
  z.object({
    id: z.uuid(),
    signed_in_at: dateTimeSchema,
    user_agent: z.string().nullable(),
    is_current: z.boolean(),
  }),
);

export type DevicePage = z.infer<typeof devicePageSchema>;

export type Device = {
  id: string;
  name: string;
  signed_in_label: string;
  is_current: boolean;
};

export const profileSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  contact_number: z.string(),
  email: z.string().nullable(),
  roles: z.array(z.enum(ROLES)),
  has_pin: z.boolean(),
});

export type Profile = z.infer<typeof profileSchema>;

export const pinStatusSchema = z.object({ has_pin: z.boolean() });

export type PinStatus = z.infer<typeof pinStatusSchema>;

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
  name: requiredTextSchema('Enter your full name.').max(MAX_NAME_LENGTH, NAME_TOO_LONG),
  contact_number: contactNumberSchema,
  email: optionalEmailSchema,
});

export type ProfileInput = z.infer<typeof profileInputSchema>;

export const passwordChangeSchema = z.object({
  current_password: z.string().min(1, 'Enter your current password.'),
  new_password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`)
    .max(MAX_PASSWORD_LENGTH, `Use at most ${MAX_PASSWORD_LENGTH} characters.`),
});

export type PasswordChange = z.infer<typeof passwordChangeSchema>;

const newPinSchema = z.object({ new_pin: pinSchema, confirm_pin: pinSchema });

const isSamePin = (values: z.infer<typeof newPinSchema>) => values.new_pin === values.confirm_pin;

const PIN_MISMATCH = { path: ['confirm_pin'], error: "The two PINs don't match." };

export const pinSetupSchema = newPinSchema.refine(isSamePin, PIN_MISMATCH);

export const pinChangeSchema = newPinSchema
  .extend({ password: z.string().min(1, 'Enter your password.') })
  .refine(isSamePin, PIN_MISMATCH);

export const accountDetailsSchema = z.object({
  name: requiredTextSchema('Enter a full name.').max(MAX_NAME_LENGTH, NAME_TOO_LONG),
  contact_number: contactNumberSchema,
  email: optionalEmailSchema,
});

export const accountRolesSchema = z.array(staffRoleSchema).min(1, 'Choose at least one role.');

export const accountInputSchema = accountDetailsSchema.extend({ roles: accountRolesSchema });

export type AccountInput = z.infer<typeof accountInputSchema>;
