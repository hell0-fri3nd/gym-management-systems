import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

import { z } from 'zod';

import { getEmail, type TestRole } from './roles';

const testEnvSchema = z.object({
  API_URL: z.url().transform((url) => url.replace(/\/+$/, '')),
  E2E_PASSWORD: z.string().min(12, 'Set E2E_PASSWORD to the password of the sample accounts.'),
  E2E_PIN: z.string().regex(/^\d{6}$/, 'Set E2E_PIN to 6 digits.'),
  E2E_ADMIN_EMAIL: z.string().optional(),
  E2E_ADMIN_PASSWORD: z.string().optional(),
});

type TestEnv = z.infer<typeof testEnvSchema>;

type TestAccount = {
  email: string;
  password: string;
};

const readRootEnv = () => {
  const path = join(process.cwd(), '..', '.env');

  return existsSync(path) ? parseEnv(readFileSync(path, 'utf8')) : {};
};

export const getRootEnv = (): TestEnv => testEnvSchema.parse({ ...readRootEnv(), ...process.env });

export const getAccount = (role: TestRole): TestAccount => {
  const env = getRootEnv();

  if (role !== 'admin') return { email: getEmail(role), password: env.E2E_PASSWORD };

  return { email: env.E2E_ADMIN_EMAIL || getEmail(role), password: env.E2E_ADMIN_PASSWORD || env.E2E_PASSWORD };
};
