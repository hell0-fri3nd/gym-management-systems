import { setTimeout as wait } from 'node:timers/promises';

import { expect, test } from '@playwright/test';

import { read, send } from '../support/client';
import { createPageSchema, expectError, expectInvalid } from '../support/contract';

import { sessionSchema, type TokenPair, tokenPairSchema } from './schemas';
import { createBearer, expectSessionAlive, readClaims, refresh, startSession } from './session';

const PATH = '/users/me/sessions';
const NEXT_TOKEN_SECOND_MS = 1_100;

const sessionPageSchema = createPageSchema(sessionSchema);

const listSessions = ({ access_token: token }: TokenPair, query = '?size=100') =>
  read('nobody', 'GET', `${PATH}${query}`, sessionPageSchema, { headers: createBearer(token) });

const startNamedSession = async () => {
  const device = `Test device ${crypto.randomUUID()}`;

  return { device, tokens: await startSession('coach', { 'User-Agent': device }) };
};

test('the list has this sign-in, newest first', async () => {
  const older = await startNamedSession();
  const current = await startNamedSession();
  const { items, page, size } = await listSessions(current.tokens);
  const devices = items.map(({ user_agent: device }) => device);
  const times = items.map(({ signed_in_at: signedInAt }) => Date.parse(signedInAt));

  expect({ page, size }).toEqual({ page: 1, size: 100 });
  expect(devices.indexOf(current.device)).toBeGreaterThanOrEqual(0);
  expect(devices.indexOf(older.device)).toBeGreaterThan(devices.indexOf(current.device));
  expect(items.filter(({ is_current: isCurrent }) => isCurrent)).toMatchObject([{ user_agent: current.device }]);
  expect(times).toEqual(times.toSorted((first, second) => second - first));
});

test('the list is paged, and a page has at most 100', async () => {
  const { tokens } = await startNamedSession();
  const { items, page, size, total } = await listSessions(tokens, '?page=1&size=1');

  expect(items).toHaveLength(1);
  expect({ page, size }).toEqual({ page: 1, size: 1 });
  expect(total).toBeGreaterThanOrEqual(1);
  expectInvalid(await send('coach', 'GET', `${PATH}?size=101`), 'size');
  expectInvalid(await send('coach', 'GET', `${PATH}?page=0`), 'page');
});

test('signing out everywhere else ends the older session and keeps this one', async () => {
  const older = await startNamedSession();
  await wait(NEXT_TOKEN_SECOND_MS);
  const current = await startNamedSession();
  const headers = createBearer(current.tokens.access_token);
  const renewed = await read('nobody', 'DELETE', PATH, tokenPairSchema, { headers });
  const devices = (await listSessions(renewed)).items.map(({ user_agent: device }) => device);

  expect(readClaims(renewed.access_token).sid).toBe(readClaims(current.tokens.access_token).sid);
  expect(devices).toContain(current.device);
  expect(devices).not.toContain(older.device);
  expectError(await refresh(older.tokens.refresh_token), 401, 'invalid_refresh_token');
  await expectSessionAlive('coach', renewed.refresh_token);

  const ended = await send('nobody', 'DELETE', PATH, { headers: createBearer(older.tokens.access_token) });
  expectError(ended, 401, 'session_ended');
});
