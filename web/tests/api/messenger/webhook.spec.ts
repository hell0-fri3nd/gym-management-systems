import { expect, test } from '@playwright/test';

import { read, send } from '../support/client';
import { expectInvalid } from '../support/contract';
import { getLocalApi } from '../support/local-api';

import { conversationPageSchema } from './schemas';
import {
  createMessage,
  deliverEvents,
  expectRefusedWebhook,
  getFacebookSecrets,
  NO_APP_SECRET,
  NO_VERIFY_TOKEN,
  postEvents,
  sign,
  WEBHOOK_PATH,
} from './webhook';

const UNKNOWN_PAGE_ID = '999999999999999';

const createSetupQuery = (values: Record<string, string> = {}): string =>
  new URLSearchParams({
    'hub.mode': 'subscribe',
    'hub.verify_token': 'test-wrong-token',
    'hub.challenge': '1158201444',
    ...values,
  }).toString();

test('refuses a setup check with a wrong verify token', async () => {
  const answer = await send('nobody', 'GET', `${WEBHOOK_PATH}?${createSetupQuery()}`);

  expectRefusedWebhook(answer);
  expect(answer.text).not.toContain('1158201444');
});

test('refuses a setup check with missing values or a challenge that is not plain', async () => {
  const empty = await send('nobody', 'GET', WEBHOOK_PATH);
  const query = createSetupQuery({ 'hub.challenge': '<script>alert(1)</script>' });

  ['hub.mode', 'hub.verify_token', 'hub.challenge'].forEach((field) => expectInvalid(empty, field));
  expectInvalid(await send('nobody', 'GET', `${WEBHOOK_PATH}?${query}`), 'hub.challenge');
});

test('answers the setup check of Facebook with its challenge as plain text', async () => {
  const { verifyToken } = getFacebookSecrets();
  test.skip(!verifyToken, NO_VERIFY_TOKEN);

  const query = createSetupQuery({ 'hub.verify_token': verifyToken ?? '' });
  const response = await fetch(`${getLocalApi().origin}/api/v1${WEBHOOK_PATH}?${query}`);

  expect(response.status).toBe(200);
  expect(response.headers.get('content-type')).toContain('text/plain');
  expect(await response.text()).toBe('1158201444');
});

test('refuses events without a signature or with a wrong one', async () => {
  const body = createMessage(UNKNOWN_PAGE_ID, 'test-refused', Date.now());

  expectRefusedWebhook(await postEvents(body));
  expectRefusedWebhook(await postEvents(body, sign(body, 'test-wrong-secret')));
});

test('refuses a signature made for another body', async () => {
  const { appSecret } = getFacebookSecrets();
  test.skip(!appSecret, NO_APP_SECRET);

  const body = createMessage(UNKNOWN_PAGE_ID, 'test-changed', Date.now());

  expectRefusedWebhook(await postEvents(`${body} `, sign(body, appSecret ?? '')));
});

test('accepts signed events of another Page and records nothing', async () => {
  const { appSecret = '' } = getFacebookSecrets();
  test.skip(!appSecret, NO_APP_SECRET);

  const sentAt = Date.now() - 1000;

  await deliverEvents(createMessage(UNKNOWN_PAGE_ID, `test-${sentAt}`, sentAt), appSecret);

  const { items } = await read('admin', 'GET', '/messenger/conversations?size=100', conversationPageSchema);

  expect(items.map(({ last_message_at: lastMessageAt }) => Date.parse(lastMessageAt))).not.toContain(sentAt);
});

test('accepts signed events it does not know, so Facebook does not send them again', async () => {
  const { appSecret = '' } = getFacebookSecrets();
  test.skip(!appSecret, NO_APP_SECRET);

  for (const body of ['{"object":"test"}', 'not json']) await deliverEvents(body, appSecret);
});
