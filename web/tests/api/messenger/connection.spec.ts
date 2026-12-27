import { expect, test } from '@playwright/test';

import { canTryWrongPassword, TOO_MANY_TRIES } from '../../e2e/support/wrong-password';
import { expectStatus, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { ANSWERS, askAssistant, findConversations, HANDOVER } from './assistant';
import {
  CONNECTION_PATH,
  connectTestPage,
  findBlocker,
  readConnection,
  restoreConnection,
  sendDisconnect,
  TEST_PAGE,
  update,
} from './connection';
import type { Connection } from './schemas';
import { createMessage, createStaffReply, deliverEvents, getFacebookSecrets, NO_APP_SECRET } from './webhook';

let before: Connection | null = null;
let blocker: string | null = 'The connection was not prepared.';

test.beforeAll(async () => {
  before = await readConnection();
  blocker = await findBlocker(before);

  if (!blocker) await connectTestPage();
});

test.beforeEach(() => {
  test.skip(blocker !== null, blocker ?? '');
});

test.afterAll(async () => {
  if (!blocker) await restoreConnection(before);
});

test('a new Page is connected, off and untested, and a second one is refused', async () => {
  const connection = await readConnection();
  const { page_id, page_name } = TEST_PAGE;

  expect(connection).toMatchObject({
    page_id,
    page_name,
    is_connected: true,
    is_enabled: false,
    last_tested_at: null,
  });

  const second = { ...TEST_PAGE, page_id: '000000000000002' };

  expectError(await send('admin', 'POST', CONNECTION_PATH, { data: second }), 409, 'messenger_already_connected');
  expect(await readConnection()).toEqual(connection);
});

test('the assistant is turned on only after a test', async () => {
  expectStatus(await sendDisconnect(), 204);
  await connectTestPage();

  const untested = await send('admin', 'PATCH', CONNECTION_PATH, { data: { is_enabled: true } });

  expectError(untested, 409, 'messenger_not_tested');
  expect((await readConnection())?.is_enabled).toBe(false);

  await askAssistant('sign_up');
  expect((await readConnection())?.last_tested_at).toEqual(expect.any(String));
  expect((await update({ is_enabled: true })).is_enabled).toBe(true);
  expect((await readConnection())?.is_enabled).toBe(true);
  expect((await update({ is_enabled: false })).is_enabled).toBe(false);
});

test('changes only the settings that were sent', async () => {
  const connection = await readConnection();
  const change = { first_message: `Hi! Auto-reply of test ${Date.now()}.`, is_handover_on_doubt: false };

  expect(await update(change)).toEqual({ ...connection, ...change });
  expect(await readConnection()).toEqual({ ...connection, ...change });
});

test('answers every allowed topic from the system, always as an automatic reply', async () => {
  await update({
    can_answer_opening_hours: true,
    can_answer_prices: true,
    can_answer_how_busy: true,
    can_answer_coaching_times: true,
    can_answer_sign_up: true,
  });

  for (const [topic, expected] of Object.entries(ANSWERS)) {
    const { reply, is_handed_to_staff: isHandedToStaff } = await askAssistant(topic);

    if (isHandedToStaff) expect(reply, topic).toBe(HANDOVER);
    else expect(reply, topic).toMatch(expected);
  }

  expect((await askAssistant('sign_up')).is_handed_to_staff).toBe(false);
});

test('hands a topic that is not allowed to staff', async () => {
  await update({ can_answer_sign_up: false });

  expect(await askAssistant('sign_up')).toMatchObject({ reply: HANDOVER, is_handed_to_staff: true });
});

test('a signed message waits for staff until they reply, and its text is not kept', async () => {
  const { appSecret = '' } = getFacebookSecrets();
  test.skip(!appSecret, NO_APP_SECRET);

  const sentAt = Date.now() - 2000;
  const person = `test-${sentAt}`;
  const message = createMessage(TEST_PAGE.page_id, person, sentAt, `Private words ${sentAt}`);
  const reply = createStaffReply(TEST_PAGE.page_id, person, sentAt + 1000);

  await deliverEvents(message, appSecret);
  await deliverEvents(message, appSecret);

  const waiting = await findConversations(sentAt);

  expect(waiting).toHaveLength(1);
  expect(waiting.at(0)).toMatchObject({ status: 'waiting_for_staff', topic: null });
  expect(JSON.stringify(waiting)).not.toContain('Private words');

  await deliverEvents(reply, appSecret);
  await deliverEvents(message, appSecret);

  expect(await findConversations(sentAt)).toEqual(waiting.map((item) => ({ ...item, status: 'staff_replied' })));
});

test('a disconnected Page stops the assistant and keeps its settings', async () => {
  await update({ can_answer_how_busy: false });
  expectStatus(await sendDisconnect(), 204);

  expect(await readConnection()).toMatchObject({ is_connected: false, is_enabled: false, can_answer_how_busy: false });
  expectError(await sendDisconnect(), 404, 'messenger_not_connected');

  const turnedOn = await send('admin', 'PATCH', CONNECTION_PATH, { data: { is_enabled: true } });
  const tested = await send('admin', 'POST', `${CONNECTION_PATH}/test`, { data: { topic: 'sign_up' } });

  expectError(turnedOn, 409, 'messenger_not_connected');
  expectError(tested, 404, 'messenger_not_connected');
  expect((await connectTestPage()).can_answer_how_busy).toBe(false);
});

test('a wrong password is refused', async () => {
  test.skip(!(await canTryWrongPassword('admin')), TOO_MANY_TRIES);
  expectStatus(await sendDisconnect(), 204);

  const answer = await sendDisconnect('test-wrong-password');

  expectInvalid(answer, 'password');
  expectError(answer, 422, 'wrong_password');
});
