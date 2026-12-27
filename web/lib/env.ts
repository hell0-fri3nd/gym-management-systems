import 'server-only';

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

import { z } from 'zod';

const envSchema = z.object({
  API_URL: z.url({ protocol: /^https?$/ }).transform((url) => url.replace(/\/+$/, '')),
  NODE_ENV: z.enum(['development', 'production', 'test']),
});

type Env = z.infer<typeof envSchema>;

let parsedEnv: Env | undefined;

const readRootApiUrl = (): string | undefined => {
  const path = join(process.cwd(), '..', '.env');

  return existsSync(path) ? parseEnv(readFileSync(path, 'utf8')).API_URL : undefined;
};

export const getEnv = (): Env => {
  parsedEnv ??= envSchema.parse({
    API_URL: process.env.API_URL ?? readRootApiUrl(),
    NODE_ENV: process.env.NODE_ENV,
  });

  return parsedEnv;
};
