import { expect, test } from '@playwright/test';

import { send } from '../support/client';
import { expectInvalid } from '../support/contract';

import { CONNECTION_PATH, TEST_PAGE } from './connection';

const PASTED_TOKEN = 'EAABtestOnlyNotARealToken';

test('refuses a Page with wrong values', async () => {
  const refused = [
    [{ page_id: 'not-a-number' }, 'page_id'],
    [{ page_id: '1'.repeat(65) }, 'page_id'],
    [{ page_name: '   ' }, 'page_name'],
    [{ page_name: 'a'.repeat(201) }, 'page_name'],
    [{ token_reference: 'a' }, 'token_reference'],
    [{ is_enabled: true }, 'is_enabled'],
  ] as const;

  for (const [change, field] of refused) {
    expectInvalid(await send('admin', 'POST', CONNECTION_PATH, { data: { ...TEST_PAGE, ...change } }), field);
  }
});

test('refuses a pasted Page token and never repeats it', async () => {
  const data = { ...TEST_PAGE, token_reference: PASTED_TOKEN };
  const answer = await send('admin', 'POST', CONNECTION_PATH, { data });

  expectInvalid(answer, 'token_reference');
  expect(answer.text).not.toContain(PASTED_TOKEN);
});

test('refuses wrong settings', async () => {
  const refused = [
    [{ first_message: 'Hi, I am a person.' }, 'first_message'],
    [{ first_message: '' }, 'first_message'],
    [{ first_message: `auto ${'a'.repeat(1000)}` }, 'first_message'],
    [{ answer_schedule: 'nights' }, 'answer_schedule'],
    [{ can_answer_prices: 'sometimes' }, 'can_answer_prices'],
    [{ token_reference: TEST_PAGE.token_reference }, 'token_reference'],
    [{ is_connected: true }, 'is_connected'],
  ] as const;

  for (const [data, field] of refused) {
    expectInvalid(await send('admin', 'PATCH', CONNECTION_PATH, { data }), field);
  }
});

test('refuses to test a topic the assistant does not know', async () => {
  const path = `${CONNECTION_PATH}/test`;

  expectInvalid(await send('admin', 'POST', path, { data: { topic: 'membership_of_a_member' } }), 'topic');
  expectInvalid(await send('admin', 'POST', path, { data: {} }), 'topic');
});

test('refuses to disconnect without a password', async () => {
  expectInvalid(await send('admin', 'DELETE', CONNECTION_PATH, { data: {} }), 'password');
  expectInvalid(await send('admin', 'DELETE', CONNECTION_PATH, { data: { password: '' } }), 'password');
});
