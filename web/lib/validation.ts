import { z } from 'zod';

export const contactNumberSchema = z
  .string()
  .transform((value) => value.replace(/\D/g, ''))
  .pipe(z.string().regex(/^\d{11}$/, 'Enter all 11 digits.'));

export const optionalContactNumberSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || contactNumberSchema.safeParse(value).success,
    'Enter all 11 digits, like 0917 555 0145, or leave this empty.',
  )
  .transform((value) => (value === '' ? null : contactNumberSchema.parse(value)));

export const emailSchema = (message: string) => z.string().trim().toLowerCase().pipe(z.email(message));

export const requiredTextSchema = (message: string) => z.string().trim().min(1, message);

export const getFieldErrors = (error: z.ZodError): Record<string, string> =>
  Object.fromEntries(error.issues.map((issue) => [issue.path.join('.'), issue.message]).reverse());
