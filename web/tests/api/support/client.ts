import { expect, request } from '@playwright/test';
import { z } from 'zod';

import { getAccount } from '../../e2e/support/env';
import type { TestRole } from '../../e2e/support/roles';

import { getLocalApi } from './local-api';

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type Caller = TestRole | 'nobody';

export type ApiAnswer = {
  call: string;
  status: number;
  headers: Record<string, string>;
  text: string;
  body: unknown;
};

type SendOptions = {
  data?: unknown;
  headers?: Record<string, string>;
};

type ReadOptions = SendOptions & { status?: number };

const TOKEN_REUSE_MS = 4 * 60_000;

const tokenSchema = z.object({ access_token: z.string() });
const tokens = new Map<TestRole, { value: Promise<string>; signedInAt: number }>();

const parseBody = (text: string, contentType = ''): unknown =>
  contentType.includes('application/json') && text ? JSON.parse(text) : text;

const sendRequest = async (method: Method, path: string, { data, headers }: SendOptions): Promise<ApiAnswer> => {
  const context = await request.newContext();

  try {
    const response = await context.fetch(`${getLocalApi().origin}/api/v1${path}`, { method, data, headers });
    const text = await response.text();
    const answerHeaders = response.headers();

    return {
      call: `${method} ${path}`,
      status: response.status(),
      headers: answerHeaders,
      text,
      body: parseBody(text, answerHeaders['content-type']),
    };
  } finally {
    await context.dispose();
  }
};

const signIn = async (role: TestRole): Promise<string> => {
  const { email, password } = getAccount(role);
  const answer = await sendRequest('POST', '/auth/sign-in', { data: { identifier: email, password } });

  expectStatus(answer, 200);

  return tokenSchema.parse(answer.body).access_token;
};

export const getToken = (role: TestRole): Promise<string> => {
  const saved = tokens.get(role);

  if (saved && Date.now() - saved.signedInAt < TOKEN_REUSE_MS) return saved.value;

  const value = signIn(role);
  tokens.set(role, { value, signedInAt: Date.now() });

  return value;
};

export const expectStatus = ({ call, status, text }: ApiAnswer, expected: number): void =>
  expect(status, `${call} answered ${status}: ${text.slice(0, 500)}`).toBe(expected);

export const send = async (
  caller: Caller,
  method: Method,
  path: string,
  { data, headers = {} }: SendOptions = {},
): Promise<ApiAnswer> => {
  const authorization: Record<string, string> =
    caller === 'nobody' ? {} : { Authorization: `Bearer ${await getToken(caller)}` };

  return sendRequest(method, path, { data, headers: { ...authorization, ...headers } });
};

export const read = async <Output>(
  caller: Caller,
  method: Method,
  path: string,
  schema: z.ZodType<Output>,
  { status = 200, ...options }: ReadOptions = {},
): Promise<Output> => {
  const answer = await send(caller, method, path, options);

  expectStatus(answer, status);

  return schema.parse(answer.body);
};
