import { z } from 'zod';

export const contactNumberSchema = z
  .string()
  .transform((value) => value.replace(/\D/g, ''))
  .pipe(z.string().regex(/^\d{11}$/, 'Enter all 11 digits.'));

export const requiredTextSchema = (message: string) => z.string().trim().min(1, message);

export const getFieldErrors = (error: z.ZodError): Record<string, string> =>
  Object.fromEntries(error.issues.map((issue) => [issue.path.join('.'), issue.message]).reverse());
