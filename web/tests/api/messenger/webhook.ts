import { createHmac } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

import { expect } from '@playwright/test';
import { z } from 'zod';

import { type ApiAnswer, expectStatus, send } from '../support/client';
import { expectError } from '../support/contract';

import { receiptSchema } from './schemas';

const secretsSchema = z
  .object({
    FACEBOOK_APP_SECRET: z.string().optional(),
    FACEBOOK_VERIFY_TOKEN: z.string().optional(),
  })
  .transform((env) => ({
    appSecret: env.FACEBOOK_APP_SECRET || undefined,
    verifyToken: env.FACEBOOK_VERIFY_TOKEN || undefined,
  }));

export const WEBHOOK_PATH = '/messenger/webhook';
export const NO_APP_SECRET = 'FACEBOOK_APP_SECRET is not set, so nothing can be signed.';
export const NO_VERIFY_TOKEN = 'FACEBOOK_VERIFY_TOKEN is not set, so the API refuses every setup check.';

export const getFacebookSecrets = () => {
  const path = join(process.cwd(), '..', '.env');
  const saved = existsSync(path) ? parseEnv(readFileSync(path, 'utf8')) : {};

  return secretsSchema.parse({ ...saved, ...process.env });
};

export const sign = (body: string, secret: string): string =>
  `sha256=${createHmac('sha256', secret).update(body, 'utf8').digest('hex')}`;

export const postEvents = (body: string, signature?: string): Promise<ApiAnswer> =>
  send('nobody', 'POST', WEBHOOK_PATH, {
    data: Buffer.from(body, 'utf8'),
    headers: { 'Content-Type': 'application/json', ...(signature ? { 'X-Hub-Signature-256': signature } : {}) },
  });

export const deliverEvents = async (body: string, secret: string): Promise<void> => {
  const answer = await postEvents(body, sign(body, secret));

  expectStatus(answer, 200);
  receiptSchema.parse(answer.body);
};

export const createMessage = (pageId: string, senderId: string, sentAt: number, text = 'Test message'): string =>
  JSON.stringify({
    object: 'page',
    entry: [
      {
        id: pageId,
        time: sentAt,
        messaging: [
          {
            sender: { id: senderId },
            recipient: { id: pageId },
            timestamp: sentAt,
            message: { mid: `test-${sentAt}`, text },
          },
        ],
      },
    ],
  });

export const createStaffReply = (pageId: string, personId: string, sentAt: number): string =>
  JSON.stringify({
    object: 'page',
    entry: [
      {
        id: pageId,
        time: sentAt,
        messaging: [
          {
            sender: { id: pageId },
            recipient: { id: personId },
            timestamp: sentAt,
            message: { mid: `test-reply-${sentAt}`, is_echo: true, text: 'Test reply' },
          },
        ],
      },
    ],
  });

export const expectRefusedWebhook = (answer: ApiAnswer): void => {
  expect([403, 429], `${answer.call} answered ${answer.status}`).toContain(answer.status);
  expectError(answer, answer.status, answer.status === 403 ? 'permission_denied' : 'rate_limited');
};
