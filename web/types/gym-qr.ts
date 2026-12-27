import { z } from 'zod';

export const gymQrSchema = z.object({
  code: z.string().min(1),
  changes_at: z.iso.datetime({ offset: true }),
  seconds_left: z.number().int().positive(),
});

export const gymQrDisplaySchema = z.object({
  display_token: z.string().min(1),
  expires_at: z.iso.datetime({ offset: true }),
});

export type GymQr = z.infer<typeof gymQrSchema>;
export type GymQrDisplay = z.infer<typeof gymQrDisplaySchema>;
