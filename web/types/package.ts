import { z } from 'zod';

import { requiredTextSchema } from '@/lib/validation';

export const packageUnitSchema = z.enum(['days', 'sessions']);

export const packageSchema = z.object({
  id: z.string(),
  name: z.string(),
  length: z.number().int().positive(),
  unit: packageUnitSchema,
  price: z.string(),
  sold_this_month: z.number().int(),
  is_on_sale: z.boolean(),
});

const packageLengthSchema = z
  .string()
  .trim()
  .regex(/^0*[1-9]\d{0,3}$/, 'Enter a whole number from 1 to 9999.')
  .transform(Number);

const packagePriceSchema = z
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

export const packageFormSchema = z.object({
  name: requiredTextSchema('Enter a name.'),
  length: packageLengthSchema,
  unit: packageUnitSchema,
  price: packagePriceSchema,
  is_on_sale: z.boolean(),
});

export type Package = z.infer<typeof packageSchema>;
export type PackageUnit = z.infer<typeof packageUnitSchema>;
export type PackageFormInput = z.input<typeof packageFormSchema>;
export type PackageForm = z.output<typeof packageFormSchema>;
