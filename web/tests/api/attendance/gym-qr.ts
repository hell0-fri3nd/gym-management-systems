import { z } from 'zod';

import { read } from '../support/client';

const gymQrSchema = z.strictObject({
  code: z.string().min(12).max(64),
  changes_at: z.iso.datetime(),
  seconds_left: z.number().int().min(1).max(60),
});

export const readGymQr = () => read('nobody', 'GET', '/gym-qr', gymQrSchema);
