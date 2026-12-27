import { z } from 'zod';

import type { TestRole } from '../../e2e/support/roles';
import { read } from '../support/client';

const displaySchema = z.strictObject({ display_token: z.string(), expires_at: z.iso.datetime() });

const gymQrSchema = z.strictObject({
  code: z.string().min(12).max(64),
  changes_at: z.iso.datetime(),
  seconds_left: z.number().int().min(1).max(120),
});

export const withDisplay = (token: string): Record<string, string> => ({ 'X-Display-Token': token });

export const startDisplay = (role: TestRole) =>
  read(role, 'POST', '/gym-qr/displays', displaySchema, { status: 201 });

export const readGymQr = async () => {
  const { display_token: token } = await startDisplay('staff');

  return read('nobody', 'GET', '/gym-qr', gymQrSchema, { headers: withDisplay(token) });
};
