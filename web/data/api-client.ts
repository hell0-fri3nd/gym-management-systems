import 'server-only';

import { cookies, headers } from 'next/headers';
import type { z } from 'zod';

import { getEnv } from '@/lib/env';
import { apiErrorBodySchema, ApiUnavailableError, createApiError, UnauthorizedError } from '@/lib/errors';
import { ACCESS_COOKIE } from '@/lib/session-cookies';

type ApiRequest<Output> = {
  schema: z.ZodType<Output>;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: Record<string, unknown>;
  isPublic?: boolean;
  timeoutMs?: number;
};

const DEFAULT_TIMEOUT_MS = 10_000;
const NO_CONTENT = 204;

const createHeaders = async (isPublic: boolean, hasBody: boolean) => {
  const [requestHeaders, cookieStore] = await Promise.all([headers(), cookies()]);
  const apiHeaders = new Headers({ Accept: 'application/json', 'X-Request-ID': crypto.randomUUID() });
  const clientAddress = requestHeaders.get('x-forwarded-for');
  const userAgent = requestHeaders.get('user-agent');

  if (hasBody) apiHeaders.set('Content-Type', 'application/json');
  if (clientAddress) apiHeaders.set('X-Forwarded-For', clientAddress);
  if (userAgent) apiHeaders.set('User-Agent', userAgent);
  if (isPublic) return apiHeaders;

  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;

  if (!accessToken) throw new UnauthorizedError();

  apiHeaders.set('Authorization', `Bearer ${accessToken}`);

  return apiHeaders;
};

const send = async (url: string, init: RequestInit) => {
  try {
    const response = await fetch(url, init);

    return { status: response.status, isOk: response.ok, text: await response.text() };
  } catch {
    throw new ApiUnavailableError();
  }
};

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

export const apiFetch = async <Output>(
  path: `/${string}`,
  { schema, method = 'GET', body, isPublic = false, timeoutMs = DEFAULT_TIMEOUT_MS }: ApiRequest<Output>,
): Promise<Output> => {
  const { status, isOk, text } = await send(`${getEnv().API_URL}/api/v1${path}`, {
    method,
    headers: await createHeaders(isPublic, body !== undefined),
    body: body && JSON.stringify(body),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs),
  });
  const payload = status === NO_CONTENT ? undefined : parseJson(text);

  if (!isOk) throw createApiError(status, apiErrorBodySchema.safeParse(payload).data?.error);

  const result = schema.safeParse(payload);

  if (!result.success) {
    throw createApiError(status, { code: 'invalid_response', message: 'The gym system sent an answer we can’t read.' });
  }

  return result.data;
};
