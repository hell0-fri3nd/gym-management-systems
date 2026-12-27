import { z } from 'zod';

export const gymQrSchema = z.object({
  code: z.string().min(1),
  changes_at: z.iso.datetime({ offset: true }),
  seconds_left: z.number().int().positive(),
});

export const gymQrValiditySchema = z.object({ is_current: z.boolean() });

export type GymQr = z.infer<typeof gymQrSchema>;
