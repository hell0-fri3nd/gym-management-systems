import { request } from '@playwright/test';
import { z } from 'zod';

import { getAccount, getRootEnv } from './env';
import type { TestRole } from './roles';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const tokenSchema = z.object({ access_token: z.string() });
const tokens = new Map<TestRole, string>();

const send = async (path: string, method: Method, data: unknown, token?: string): Promise<unknown> => {
  const context = await request.newContext();

  try {
    const response = await context.fetch(`${getRootEnv().API_URL}/api/v1${path}`, {
      method,
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!response.ok()) throw new Error(`${method} ${path}: ${response.status()} ${await response.text()}`);

    return response.status() === 204 ? null : await response.json();
  } finally {
    await context.dispose();
  }
};

const getToken = async (role: TestRole): Promise<string> => {
  const saved = tokens.get(role);

  if (saved) return saved;

  const { email, password } = getAccount(role);
  const answer = await send('/auth/sign-in', 'POST', { identifier: email, password });
  const { access_token: token } = tokenSchema.parse(answer);

  tokens.set(role, token);

  return token;
};

/** Reads or prepares what is really saved, straight from the API, to compare with the screen. */
export const callApi = async <Output>(
  role: TestRole,
  path: string,
  schema: z.ZodType<Output>,
  { method = 'GET', data }: { method?: Method; data?: unknown } = {},
): Promise<Output> => schema.parse(await send(path, method, data, await getToken(role)));
