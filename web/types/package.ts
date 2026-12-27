import { z } from 'zod';

import { requiredTextSchema } from '@/lib/validation';
import { moneySchema } from '@/types/money';
import { createPageSchema } from '@/types/page';

const MAX_LENGTH = 3650;

export const packageUnitSchema = z.enum(['days', 'sessions']);

export const packageKindSchema = z.enum(['day_pass', 'membership', 'coaching']);

export type PackageKind = z.infer<typeof packageKindSchema>;
export type PackageUnit = z.infer<typeof packageUnitSchema>;

export const PACKAGE_UNITS = {
  day_pass: 'days',
  membership: 'days',
  coaching: 'sessions',
} as const satisfies Record<PackageKind, PackageUnit>;

export const packageSchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    kind: packageKindSchema,
    length: z.number().int().positive(),
    price: moneySchema,
    is_on_sale: z.boolean(),
    sold_this_month: z.number().int().nullable(),
  })
  .transform((item) => ({ ...item, unit: packageUnitSchema.parse(PACKAGE_UNITS[item.kind]) }));

export const packagePageSchema = createPageSchema(packageSchema);

export const packageSavedSchema = z.object({ id: z.uuid() });

const packageLengthSchema = z
  .string()
  .trim()
  .regex(/^\d{1,5}$/, `Enter a whole number from 1 to ${MAX_LENGTH}.`)
  .transform(Number)
  .refine((value) => value >= 1 && value <= MAX_LENGTH, `Enter a whole number from 1 to ${MAX_LENGTH}.`);

export const packagePriceSchema = z
  .string()
  .transform((value) => value.replace(/[₱,\s]/g, ''))
  .pipe(
    z
      .string()
      .regex(/^\d{1,6}(\.\d{1,2})?$/, 'Enter a price, like 1,500.')
      .refine((value) => Number(value) > 0, 'Enter a price above ₱0.'),
  )
  .transform((value) => {
    const [whole = '0', cents = ''] = value.split('.');

    return `${whole.replace(/^0+(?=\d)/, '')}.${cents.padEnd(2, '0')}`;
  });

export const packageFormSchema = z
  .object({
    name: requiredTextSchema('Enter a name.').max(100, 'Use 100 characters or fewer.'),
    kind: packageKindSchema,
    length: packageLengthSchema,
    price: packagePriceSchema,
    is_on_sale: z.boolean(),
    password: z.string().min(1, 'Enter your password.').max(1024, 'This password is too long.'),
  })
  .refine(({ kind, length }) => kind !== 'day_pass' || length === 1, {
    path: ['length'],
    message: 'A day pass lasts 1 day.',
  });

export type Package = z.infer<typeof packageSchema>;
export type PackageFormInput = z.input<typeof packageFormSchema>;
export type PackageForm = z.output<typeof packageFormSchema>;
