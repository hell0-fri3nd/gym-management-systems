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
  headers?: Record<string, string>;
  isPublic?: boolean;
  timeoutMs?: number;
};

const DEFAULT_TIMEOUT_MS = 10_000;
const NO_CONTENT = 204;

const createHeaders = async (isPublic: boolean, hasBody: boolean, extraHeaders: Record<string, string> = {}) => {
  const [requestHeaders, cookieStore] = await Promise.all([headers(), cookies()]);
  const apiHeaders = new Headers({
    ...extraHeaders,
    Accept: 'application/json',
    'X-Request-ID': crypto.randomUUID(),
  });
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
  {
    schema,
    method = 'GET',
    body,
    headers: extraHeaders,
    isPublic = false,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  }: ApiRequest<Output>,
): Promise<Output> => {
  const { status, isOk, text } = await send(`${getEnv().API_URL}/api/v1${path}`, {
    method,
    headers: await createHeaders(isPublic, body !== undefined, extraHeaders),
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

type ApiStreamRequest = {
  signal: AbortSignal;
  isPublic?: boolean;
  extraHeaders?: Record<string, string>;
};

const STREAM_HEADERS = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-store, no-transform',
  'X-Accel-Buffering': 'no',
};

export const apiStream = async (
  path: `/${string}`,
  { signal, isPublic = false, extraHeaders = {} }: ApiStreamRequest,
): Promise<Response> => {
  try {
    const headers = await createHeaders(isPublic, false);

    headers.set('Accept', 'text/event-stream');
    Object.entries(extraHeaders).forEach(([name, value]) => headers.set(name, value));

    const { ok: isOk, status, body } = await fetch(`${getEnv().API_URL}/api/v1${path}`, {
      headers,
      cache: 'no-store',
      redirect: 'error',
      signal,
    });

    if (isOk) return new Response(body, { headers: STREAM_HEADERS });

    await body?.cancel();
    return new Response(null, { status });
  } catch (error) {
    return new Response(null, { status: error instanceof UnauthorizedError ? 401 : 503 });
  }
};

export const apiDownload = async (path: `/${string}`, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<string> => {
  const { status, isOk, text } = await send(`${getEnv().API_URL}/api/v1${path}`, {
    headers: await createHeaders(false, false),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!isOk) throw createApiError(status, apiErrorBodySchema.safeParse(parseJson(text)).data?.error);

  return text;
};
