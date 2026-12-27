import { expect } from '@playwright/test';

import { getAccount } from '../../e2e/support/env';
import { type ApiAnswer, expectStatus, read, send } from '../support/client';
import { expectError } from '../support/contract';

import { type Connection, connectionSchema } from './schemas';

export const CONNECTION_PATH = '/messenger/connection';

export const TEST_PAGE = {
  page_id: '000000000000001',
  page_name: 'Test Page Only',
  token_reference: 'test/not-a-real-token',
} as const;

const REAL_PAGE = 'A Facebook Page is connected, and the tests never replace or disconnect it.';
const TOO_MANY_PASSWORDS = 'Too many wrong passwords of the Admin in 15 minutes, so a Page could not be disconnected.';

export const readConnection = async (): Promise<Connection | null> => {
  const answer = await send('admin', 'GET', CONNECTION_PATH);

  if (answer.status === 404) {
    expectError(answer, 404, 'messenger_not_connected');
    return null;
  }

  expectStatus(answer, 200);

  return connectionSchema.parse(answer.body);
};

export const update = (data: Partial<Connection>): Promise<Connection> =>
  read('admin', 'PATCH', CONNECTION_PATH, connectionSchema, { data });

export const sendDisconnect = (password = getAccount('admin').password): Promise<ApiAnswer> =>
  send('admin', 'DELETE', CONNECTION_PATH, { data: { password } });

export const connectTestPage = async (): Promise<Connection> => {
  const answer = await send('admin', 'POST', CONNECTION_PATH, { data: TEST_PAGE });

  expectStatus(answer, 201);
  expect(answer.headers.location).toBe('/api/v1/messenger/connection');
  expect(answer.text).not.toContain(TEST_PAGE.token_reference);

  return connectionSchema.parse(answer.body);
};

export const findBlocker = async (current: Connection | null): Promise<string | null> => {
  if (current?.is_connected && current.page_id !== TEST_PAGE.page_id) return REAL_PAGE;

  const answer = await sendDisconnect();

  if (answer.status === 429) {
    expectError(answer, 429, 'rate_limited');
    return TOO_MANY_PASSWORDS;
  }

  if (current?.is_connected) expectStatus(answer, 204);
  else expectError(answer, 404, 'messenger_not_connected');

  return null;
};

export const restoreConnection = async (before: Connection | null): Promise<void> => {
  const current = await readConnection();

  if (current?.is_connected && current.page_id === TEST_PAGE.page_id) expectStatus(await sendDisconnect(), 204);
  if (!before) return;

  const { can_answer_opening_hours, can_answer_prices, can_answer_how_busy, can_answer_coaching_times } = before;
  const { can_answer_sign_up, is_handover_on_request, is_handover_on_doubt, is_handover_on_sensitive } = before;

  await update({
    can_answer_opening_hours,
    can_answer_prices,
    can_answer_how_busy,
    can_answer_coaching_times,
    can_answer_sign_up,
    is_handover_on_request,
    is_handover_on_doubt,
    is_handover_on_sensitive,
    answer_schedule: before.answer_schedule,
    first_message: before.first_message,
  });
};
